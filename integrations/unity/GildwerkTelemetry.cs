// Gildwerk telemetry for Unity (2019.4+). Put it on one GameObject in your first scene (next to GildwerkReport, if used).
// Measures play time per session and reports it to the portal: start, a heartbeat every minute, end, and - at the next
// start - a crash if the last session did not end cleanly.
// Time comes from a wall clock (Stopwatch), independent of frame rate and Time.timeScale. Time.timeScale == 0 (the usual
// pause), SetPaused(true) and an inactive window count as open, not as played. Loading screens count; gaps longer than
// 5 minutes (standby, debugger) are not counted.
// Reports are sent one after another, in order. Without network they wait in memory and in a queue file. On quit the end
// report is saved first and then sent (at most 2 seconds); if the portal is not reachable it follows at the next start.
// Key: the one GildwerkReport stored when the player linked the game (PlayerPrefs "gildwerk.key"); for internal test
// builds you may enter the restricted GAME key of the project below. Never put any other key into a game.
// Without a key nothing is sent and nothing is queued on disk; reports of the running session wait in memory until a key
// exists (e.g. the player links the game with F8).
// Every session report carries "started" (UTC start time) and every event an "id": a session delivered later from the
// queue keeps its real date, and an event sent twice (e.g. after a timeout) is counted once.
// Privacy: GildwerkTelemetry.Instance.SetEnabled(false) (e.g. from your options menu) sends nothing more and deletes the
// queue; SetEnabled(true) starts a new session.
// Written in plain C# 5 so it also compiles with old toolchains.

using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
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
    const double MaxGap = 300.0;       // longer gaps are not counted
    const double RetrySeconds = 15.0;  // after a network error
    const double QuitBudget = 2.0;     // the end report may delay quitting at most this long

    class Item { public int id; public string path, body; }

    static GildwerkTelemetry instance;
    static readonly Stopwatch clock = Stopwatch.StartNew();
    string session = "";
    string startedUtc = "";  // wall clock of the session start (UTC): reports sent later keep their real date
    double played, opened, nextBeat, lastClock, retryAt;
    int errors, matches, nextId = 1, inFlight;
    bool paused, quitting, started;
    readonly List<Item> outbox = new List<Item>();
    UnityWebRequest current;

    public static GildwerkTelemetry Instance { get { return instance; } }
    public int PlayedSeconds { get { return (int)played; } }
    public int OpenSeconds { get { return (int)opened; } }
    public string Session { get { return session; } }

    string QueueFile { get { return Path.Combine(Application.persistentDataPath, "gildwerk_queue.jsonl"); } }
    string MarkerFile { get { return Path.Combine(Application.persistentDataPath, "gildwerk_session.json"); } }
    static double Now { get { return clock.Elapsed.TotalSeconds; } }

    public bool Enabled { get { return PlayerPrefs.GetInt(PrefOn, telemetryDefault ? 1 : 0) == 1; } }

    string Key()
    {
        string k = PlayerPrefs.GetString(PrefKey, "");
        return string.IsNullOrEmpty(k) ? gameKey : k;
    }

    string BaseUrl()
    {
        string u = (portalUrl ?? "").Trim().TrimEnd('/');
        if (u.EndsWith("/api")) u = u.Substring(0, u.Length - 4);
        if (u.StartsWith("https://") || u.StartsWith("http://localhost") || u.StartsWith("http://127.0.0.1") || u.StartsWith("http://[::1]")) return u;
        return "";  // placeholder, empty or plain http to another host: nothing is sent
    }

    void Awake()
    {
        if (instance != null && instance != this) { Destroy(gameObject); return; }
        instance = this;
        DontDestroyOnLoad(gameObject);
        Application.logMessageReceived += OnLog;
    }

    void OnDestroy()
    {
        Application.logMessageReceived -= OnLog;
        if (instance == this) instance = null;
    }

    void Start()
    {
        started = true;
        lastClock = Now;
        if (!Enabled) return;
        LoadQueue();
        if (File.Exists(MarkerFile))
        {
            string old = "";
            try { old = File.ReadAllText(MarkerFile); } catch (Exception) { }
            if (old.Length > 2) Send("game/session", old.Replace("\"state\":\"beat\"", "\"state\":\"crash\""));
        }
        StartSession();
    }

    void StartSession()
    {
        session = Guid.NewGuid().ToString("N");
        startedUtc = DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", System.Globalization.CultureInfo.InvariantCulture);
        played = opened = 0;
        errors = matches = 0;
        nextBeat = Math.Max(beatSeconds, 10f);
        lastClock = Now;
        Send("game/session", Body("start"));
        WriteMarker();
    }

    void Advance()
    {
        double now = Now, step = now - lastClock;
        lastClock = now;
        if (step < 0 || step > MaxGap) step = 0;
        opened += step;
        if (!paused && (Application.isFocused || Application.isBatchMode) && Time.timeScale > 0f) played += step;
    }

    void Update()
    {
        if (string.IsNullOrEmpty(session)) lastClock = Now;
        else
        {
            Advance();
            if (opened >= nextBeat)
            {
                nextBeat = opened + Math.Max(beatSeconds, 10f);
                WriteMarker();
                if (Enabled) Send("game/session", Body("beat"));
                if (outbox.Count > 1) SaveQueue();  // a backlog is waiting (no network or no key yet): keep it on disk
            }
        }
        Pump();
    }

    void OnApplicationPause(bool pause)
    {
        // Mobile: the system may end the app in the background without a quit; keep everything on disk.
        if (pause && !string.IsNullOrEmpty(session)) { Advance(); WriteMarker(); SaveQueue(); }
    }

    void OnApplicationQuit()
    {
        if (quitting) return;
        quitting = true;
        if (!string.IsNullOrEmpty(session) && Enabled)
        {
            Advance();
            outbox.Add(new Item { id = nextId++, path = "game/session", body = Body("end") });
        }
        session = "";
        SaveQueue();  // first on disk: whatever does not arrive below follows at the next start
        try { File.Delete(MarkerFile); } catch (Exception) { }
        // There is no next frame: send synchronously, one after another, for at most two seconds.
        double until = Now + QuitBudget;
        if (current != null)
        {
            while (!current.isDone && Now < until) System.Threading.Thread.Sleep(10);
            if (current.isDone) Finish(inFlight, Retry(current));
        }
        while (outbox.Count > 0 && Now < until && Key().Length > 0 && BaseUrl().Length > 0)
        {
            Item it = outbox[0];
            UnityWebRequest req = Request(it.path, it.body, Math.Max(1, (int)(until - Now)));
            req.SendWebRequest();
            while (!req.isDone && Now < until) System.Threading.Thread.Sleep(10);
            bool retry = !req.isDone || Retry(req);
            req.Dispose();
            if (retry) break;
            outbox.RemoveAt(0);
            SaveQueue();
        }
    }

    void OnLog(string condition, string stack, LogType type)
    {
        if (type == LogType.Exception || type == LogType.Error) errors++;
    }

    // ---------- public API
    public void MatchDone() { matches++; }

    public void ErrorHappened() { errors++; }

    /// <summary>Pause menu without Time.timeScale = 0: time counts as open, not as played.</summary>
    public void SetPaused(bool on) { paused = on; }

    public void ReportEvent(string name, float value)
    {
        if (!Enabled || string.IsNullOrEmpty(session)) return;
        // The id makes the event unique: sent twice (e.g. after a timeout although it arrived), it is counted once.
        Send("game/events", "{\"session\":" + Q(session) + ",\"events\":[{\"id\":" + Q(Guid.NewGuid().ToString("N")) + ",\"name\":" + Q(name.Length > 40 ? name.Substring(0, 40) : name) + ",\"value\":" + Num(value) + "}]}");
    }

    public void SetEnabled(bool on)
    {
        bool wasOn = Enabled;
        PlayerPrefs.SetInt(PrefOn, on ? 1 : 0);
        PlayerPrefs.Save();
        if (!on)
        {
            // Nothing more leaves the game; the portal keeps the session as "running" with the last heartbeat.
            outbox.Clear();
            session = "";
            try { File.Delete(QueueFile); File.Delete(MarkerFile); } catch (Exception) { }
        }
        else if (!wasOn && started && string.IsNullOrEmpty(session) && !quitting)  // before Start(), Start() opens the session
        {
            StartSession();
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
        if (startedUtc.Length > 0) sb.Append(",\"started\":").Append(Q(startedUtc));
        return sb.Append("}").ToString();
    }

    void WriteMarker()
    {
        try { File.WriteAllText(MarkerFile, Body("beat")); } catch (Exception) { }
    }

    void Send(string path, string body)
    {
        outbox.Add(new Item { id = nextId++, path = path, body = body });
        int keep = inFlight != 0 ? 1 : 0;  // never drop the request that is on its way
        while (outbox.Count > QueueMax) outbox.RemoveAt(keep);
        Pump();
    }

    void Pump()
    {
        if (inFlight != 0 || quitting || outbox.Count == 0 || Now < retryAt) return;
        if (Key().Length == 0 || BaseUrl().Length == 0) return;  // waits in memory until a key exists
        StartCoroutine(SendItem(outbox[0]));
    }

    IEnumerator SendItem(Item it)
    {
        inFlight = it.id;
        UnityWebRequest req = Request(it.path, it.body, 10);
        current = req;
        yield return req.SendWebRequest();
        if (current != req) yield break;  // already handled while quitting
        current = null;
        bool retry = Retry(req);
        req.Dispose();
        Finish(it.id, retry);
        Pump();
    }

    void Finish(int id, bool retry)
    {
        inFlight = 0;
        current = null;
        if (retry)
        {
            retryAt = Now + RetrySeconds;
            SaveQueue();
            return;
        }
        int i = outbox.FindIndex(x => x.id == id);
        if (i >= 0) outbox.RemoveAt(i);
        if (outbox.Count == 0 || File.Exists(QueueFile)) SaveQueue();  // keep the copy on disk in step
    }

    void LoadQueue()
    {
        try
        {
            if (!File.Exists(QueueFile)) return;
            foreach (string line in File.ReadAllLines(QueueFile))
            {
                int tab = line.IndexOf('\t');
                if (tab < 1 || tab + 1 >= line.Length || line[tab + 1] != '{') continue;
                outbox.Add(new Item { id = nextId++, path = line.Substring(0, tab), body = line.Substring(tab + 1) });
            }
            while (outbox.Count > QueueMax) outbox.RemoveAt(0);
        }
        catch (Exception) { }
    }

    void SaveQueue()
    {
        try
        {
            if (outbox.Count == 0 || Key().Length == 0 || !Enabled)
            {
                // Without a key nothing is kept on disk: reports of an unlinked game are not collected.
                if (File.Exists(QueueFile)) File.Delete(QueueFile);
                return;
            }
            var lines = new string[outbox.Count];
            for (int i = 0; i < outbox.Count; i++) lines[i] = outbox[i].path + "\t" + outbox[i].body;
            File.WriteAllLines(QueueFile, lines);
        }
        catch (Exception) { }
    }

    UnityWebRequest Request(string path, string body, int timeout)
    {
        var req = new UnityWebRequest(BaseUrl() + "/api/" + path, "POST");
        req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(body));
        req.downloadHandler = new DownloadHandlerBuffer();
        req.SetRequestHeader("Content-Type", "application/json");
        req.SetRequestHeader("X-Api-Key", Key());
        if (project.Length > 0) req.SetRequestHeader("X-K9-Project", project);
        req.timeout = timeout;
        return req;
    }

    // true = try again later (no network or server error); 4xx = rejected for good (bad data does not get better)
    static bool Retry(UnityWebRequest req)
    {
        long code = req.responseCode;
        return code == 0 || code == 429 || code >= 500;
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
