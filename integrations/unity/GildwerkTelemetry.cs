// Gildwerk telemetry for Unity (2019.4+). Put it on one GameObject in your first scene (next to GildwerkReport, if used).
// Measures play time per session and reports it to the portal: start, a heartbeat every minute, end, and - at the next
// start - a crash if the last session did not end cleanly. Without network the reports wait in a queue file.
// Key: the one GildwerkReport stored when the player linked the game (PlayerPrefs "gildwerk.key"); for internal test
// builds you may enter the restricted GAME key of the project below. Never put any other key into a game.
// Privacy: GildwerkTelemetry.SetEnabled(false) (e.g. from your options menu) sends nothing and deletes the queue.
// Written in plain C# 5 so it also compiles with old toolchains.

using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

public class GildwerkTelemetry : MonoBehaviour
{
    [Header("Portal")]
    [Tooltip("e.g. https://portal.example.com (no trailing /api)")]
    public string portalUrl = "<PORTAL_URL>";
    [Tooltip("Only the restricted game key of the project, only for internal test builds. Empty = key from linking (F8).")]
    public string gameKey = "";
    [Tooltip("Project in the portal (empty = the project the key belongs to)")]
    public string project = "";
    [Tooltip("Build label as in the portal, e.g. 0.4.2-test")]
    public string buildLabel = "";
    [Tooltip("Mark sessions as trial runs (not counted in the statistics)")]
    public bool testRun = false;
    [Tooltip("Default of the privacy switch (the player can change it, stored in PlayerPrefs)")]
    public bool telemetryDefault = true;
    public float beatSeconds = 60f;

    const string PrefKey = "gildwerk.key", PrefName = "gildwerk.name", PrefOn = "gildwerk.telemetry";
    const int QueueMax = 200;

    static GildwerkTelemetry instance;
    string session = "";
    float played, opened, nextBeat;
    int errors, matches;
    bool sending, quitting;

    public static GildwerkTelemetry Instance { get { return instance; } }

    string Api(string path) { return portalUrl.TrimEnd('/') + "/api/" + path; }
    string QueueFile { get { return Path.Combine(Application.persistentDataPath, "gildwerk_queue.jsonl"); } }
    string MarkerFile { get { return Path.Combine(Application.persistentDataPath, "gildwerk_session.json"); } }

    public bool Enabled { get { return PlayerPrefs.GetInt(PrefOn, telemetryDefault ? 1 : 0) == 1; } }

    string Key()
    {
        string k = PlayerPrefs.GetString(PrefKey, "");
        return string.IsNullOrEmpty(k) ? gameKey : k;
    }

    void Awake()
    {
        if (instance != null && instance != this) { Destroy(gameObject); return; }
        instance = this;
        DontDestroyOnLoad(gameObject);
        Application.logMessageReceived += OnLog;
    }

    void OnDestroy() { Application.logMessageReceived -= OnLog; }

    void Start()
    {
        if (!Enabled) return;
        if (File.Exists(MarkerFile))
        {
            string old = "";
            try { old = File.ReadAllText(MarkerFile); } catch (Exception) { }
            if (old.Length > 2) StartCoroutine(Post("game/session", old.Replace("\"state\":\"beat\"", "\"state\":\"crash\"")));
        }
        session = Guid.NewGuid().ToString("N");
        played = opened = 0f;
        nextBeat = beatSeconds;
        StartCoroutine(Post("game/session", Body("start")));
        WriteMarker();
    }

    void Update()
    {
        if (string.IsNullOrEmpty(session)) return;
        float dt = Time.unscaledDeltaTime;
        opened += dt;
        if (Application.isFocused && Time.timeScale > 0f) played += dt;
        if (opened >= nextBeat)
        {
            nextBeat = opened + beatSeconds;
            WriteMarker();
            if (Enabled) StartCoroutine(Post("game/session", Body("beat")));
        }
    }

    void OnApplicationQuit()
    {
        if (string.IsNullOrEmpty(session) || quitting) return;
        quitting = true;
        if (Enabled) SendNow("game/session", Body("end"));
        try { File.Delete(MarkerFile); } catch (Exception) { }
    }

    void OnLog(string condition, string stack, LogType type)
    {
        if (type == LogType.Exception || type == LogType.Error) errors++;
    }

    // ---------- public API
    public void MatchDone() { matches++; }

    public void ReportEvent(string name, float value)
    {
        if (!Enabled || string.IsNullOrEmpty(session)) return;
        string body = "{\"session\":" + Q(session) + ",\"events\":[{\"name\":" + Q(name.Length > 40 ? name.Substring(0, 40) : name) + ",\"value\":" + Num(value) + "}]}";
        StartCoroutine(Post("game/events", body));
    }

    public void SetEnabled(bool on)
    {
        PlayerPrefs.SetInt(PrefOn, on ? 1 : 0);
        PlayerPrefs.Save();
        if (!on)
        {
            try { File.Delete(QueueFile); File.Delete(MarkerFile); } catch (Exception) { }
        }
    }

    // ---------- body, marker, queue
    string Body(string state)
    {
        var sb = new StringBuilder("{");
        sb.Append("\"session\":").Append(Q(session));
        sb.Append(",\"state\":").Append(Q(state));
        sb.Append(",\"seconds\":").Append(((int)played).ToString());
        sb.Append(",\"open_seconds\":").Append(((int)opened).ToString());
        sb.Append(",\"build\":").Append(Q(buildLabel));
        sb.Append(",\"version\":").Append(Q(Application.version));
        sb.Append(",\"platform\":").Append(Q(Application.platform.ToString().ToLowerInvariant()));
        sb.Append(",\"engine\":\"unity\"");
        sb.Append(",\"errors\":").Append(errors.ToString());
        sb.Append(",\"matches\":").Append(matches.ToString());
        string name = PlayerPrefs.GetString(PrefName, "");
        if (name.Length > 0) sb.Append(",\"player\":").Append(Q(name));
        sb.Append(",\"test\":").Append(testRun ? "true" : "false");
        return sb.Append("}").ToString();
    }

    void WriteMarker()
    {
        try { File.WriteAllText(MarkerFile, Body("beat")); } catch (Exception) { }
    }

    void Enqueue(string path, string body)
    {
        try
        {
            File.AppendAllText(QueueFile, path + "\t" + body + "\n");
            string[] lines = File.ReadAllLines(QueueFile);
            if (lines.Length > QueueMax)
            {
                string[] keep = new string[QueueMax];
                Array.Copy(lines, lines.Length - QueueMax, keep, 0, QueueMax);
                File.WriteAllLines(QueueFile, keep);
            }
        }
        catch (Exception) { }
    }

    IEnumerator Flush()
    {
        if (sending || !File.Exists(QueueFile)) yield break;
        sending = true;
        string[] lines;
        try { lines = File.ReadAllLines(QueueFile); File.Delete(QueueFile); }
        catch (Exception) { sending = false; yield break; }
        var left = new List<string>();
        foreach (string line in lines)
        {
            int tab = line.IndexOf('\t');
            if (tab < 1) continue;
            if (left.Count > 0) { left.Add(line); continue; }
            UnityWebRequest req = Request(line.Substring(0, tab), line.Substring(tab + 1));
            yield return req.SendWebRequest();
            if (Retry(req)) left.Add(line);
            req.Dispose();
        }
        foreach (string line in left) Enqueue(line.Substring(0, line.IndexOf('\t')), line.Substring(line.IndexOf('\t') + 1));
        sending = false;
    }

    UnityWebRequest Request(string path, string body)
    {
        var req = new UnityWebRequest(Api(path), "POST");
        req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(body));
        req.downloadHandler = new DownloadHandlerBuffer();
        req.SetRequestHeader("Content-Type", "application/json");
        req.SetRequestHeader("X-Api-Key", Key());
        if (project.Length > 0) req.SetRequestHeader("X-K9-Project", project);
        req.timeout = 10;
        return req;
    }

    // true = try again later (no network or server error); 4xx = rejected for good
    static bool Retry(UnityWebRequest req)
    {
        long code = req.responseCode;
        return code == 0 || code == 429 || code >= 500;
    }

    IEnumerator Post(string path, string body)
    {
        if (string.IsNullOrEmpty(Key())) yield break;
        UnityWebRequest req = Request(path, body);
        yield return req.SendWebRequest();
        bool retry = Retry(req);
        req.Dispose();
        if (retry) Enqueue(path, body);
        else StartCoroutine(Flush());
    }

    // On quit there is no next frame: send synchronously for at most two seconds, otherwise queue it.
    void SendNow(string path, string body)
    {
        if (string.IsNullOrEmpty(Key())) return;
        UnityWebRequest req = Request(path, body);
        UnityWebRequestAsyncOperation op = req.SendWebRequest();
        DateTime until = DateTime.UtcNow.AddSeconds(2);
        while (!op.isDone && DateTime.UtcNow < until) System.Threading.Thread.Sleep(20);
        if (!op.isDone || Retry(req)) Enqueue(path, body);
        req.Dispose();
    }

    static string Num(float v) { return v.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture); }

    static string Q(string s)
    {
        var sb = new StringBuilder("\"");
        foreach (char c in s ?? "")
        {
            if (c == '"' || c == '\\') sb.Append('\\').Append(c);
            else if (c < ' ') sb.Append("\\u").Append(((int)c).ToString("x4"));
            else sb.Append(c);
        }
        return sb.Append('"').ToString();
    }
}
