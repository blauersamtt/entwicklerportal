// Gildwerk report component for Unity (2021.3+). Put it on one GameObject in your first scene.
// F8: screenshot + simple IMGUI panel to send a bug or an idea to a Gildwerk portal.
// Linking: the browser opens <PortalUrl>/#/verbinden/<code>, the player confirms, the key is stored in PlayerPrefs.
// Uncaught exceptions are sent once per signature (only if autoSendErrors is on - ask the player first).
// Player-facing texts are Swiss German; translate them freely.

using System;
using System.Collections;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

public class GildwerkReport : MonoBehaviour
{
    [Header("Portal")]
    [Tooltip("e.g. https://portal.example.com (no trailing /api)")]
    public string portalUrl = "<PORTAL_URL>";
    [Tooltip("Label of a build in the portal; empty = newest build")]
    public string buildLabel = "";
    public KeyCode hotkey = KeyCode.F8;
    [Tooltip("Send uncaught exceptions automatically. Only with the player's consent.")]
    public bool autoSendErrors = false;

    const string PrefKey = "gildwerk.key", PrefName = "gildwerk.name";

    string apiKey = "", playerName = "";
    bool open;
    string title = "", text = "", status = "";
    bool isIdea, attach = true;
    byte[] shotPng;
    string linkCode;
    float linkUntil;
    readonly HashSet<string> sentSignatures = new HashSet<string>();
    readonly Queue<string> logTail = new Queue<string>();

    public bool IsLinked => !string.IsNullOrEmpty(apiKey);
    string Api(string path) => portalUrl.TrimEnd('/') + "/api/" + path;

    void Awake()
    {
        DontDestroyOnLoad(gameObject);
        apiKey = PlayerPrefs.GetString(PrefKey, "");
        playerName = PlayerPrefs.GetString(PrefName, "");
        Application.logMessageReceived += OnLog;
    }

    void OnDestroy() => Application.logMessageReceived -= OnLog;

    void Update()
    {
        if (Input.GetKeyDown(hotkey))
        {
            if (open) open = false;
            else StartCoroutine(OpenWithShot());
        }
    }

    IEnumerator OpenWithShot()
    {
        yield return new WaitForEndOfFrame(); // capture before the panel is drawn
        var tex = ScreenCapture.CaptureScreenshotAsTexture();
        shotPng = tex.EncodeToPNG();
        Destroy(tex);
        status = "";
        open = true;
    }

    // ------------------------------------------------------------ Panel (replace with your own UI if you like)

    void OnGUI()
    {
        if (!open) return;
        GUILayout.BeginArea(new Rect(Screen.width / 2f - 280, Screen.height / 2f - 200, 560, 400), GUI.skin.box);
        if (!IsLinked)
        {
            GUILayout.Label("Spiel mit dem Portal verbinden");
            GUILayout.Label("Einmalig: Der Browser öffnet das Portal, dort anmelden und «Verbinden» drücken.");
            if (GUILayout.Button("Mit Portal verbinden")) StartLink();
        }
        else
        {
            GUILayout.Label("Bug oder Idee melden (" + playerName + ")");
            GUILayout.Label("Titel");
            title = GUILayout.TextField(title, 160);
            GUILayout.Label("Was ist passiert? Was hast du erwartet?");
            text = GUILayout.TextArea(text, 6000, GUILayout.Height(140));
            isIdea = GUILayout.Toggle(isIdea, "Das ist eine Idee, kein Fehler");
            attach = GUILayout.Toggle(attach, "Bildschirmfoto und Protokoll mitschicken");
            if (GUILayout.Button("Senden")) Submit(title, text, isIdea, "mittel", attach);
        }
        GUILayout.Label(status);
        if (GUILayout.Button("Schliessen")) open = false;
        GUILayout.EndArea();
    }

    // ------------------------------------------------------------ Linking

    public void StartLink()
    {
        linkCode = Guid.NewGuid().ToString("N"); // 32 hex chars; the portal accepts 24..64
        linkUntil = Time.realtimeSinceStartup + 600f;
        Application.OpenURL(portalUrl.TrimEnd('/') + "/#/verbinden/" + linkCode);
        status = "Der Browser ist offen. Dort anmelden und «Verbinden» drücken.";
        StartCoroutine(PollLink(linkCode));
    }

    IEnumerator PollLink(string code)
    {
        while (code == linkCode && Time.realtimeSinceStartup < linkUntil)
        {
            yield return new WaitForSecondsRealtime(2f);
            using (var req = UnityWebRequest.Get(Api("game/link?code=" + code)))
            {
                yield return req.SendWebRequest();
                if (req.result != UnityWebRequest.Result.Success) continue;
                var r = JsonUtility.FromJson<LinkResponse>(req.downloadHandler.text);
                if (r != null && r.ready)
                {
                    apiKey = r.key;
                    playerName = r.name;
                    PlayerPrefs.SetString(PrefKey, apiKey);  // plain text; use OS secure storage if you need more
                    PlayerPrefs.SetString(PrefName, playerName);
                    PlayerPrefs.Save();
                    linkCode = null;
                    status = "Verbunden als " + playerName + ".";
                    yield break;
                }
            }
        }
        if (code == linkCode) { linkCode = null; status = "Zeit abgelaufen. Bitte nochmals verbinden."; }
    }

    // ------------------------------------------------------------ Sending

    /// <summary>Send a bug (isIdea=false) or an idea. Severity: blocker|hoch|mittel|niedrig.</summary>
    public void Submit(string reportTitle, string description, bool idea, string severity = "mittel", bool withShotAndLog = true)
    {
        if (!IsLinked) { status = "Noch nicht mit dem Portal verbunden."; return; }
        if (reportTitle == null || reportTitle.Trim().Length < 3) { status = "Bitte einen Titel mit mindestens 3 Zeichen eingeben."; return; }
        var body = new ReportBody
        {
            title = Cut(reportTitle.Trim(), 160),
            description = Cut(description ?? "", 7000),
            severity = severity,
            build = Cut(buildLabel, 80),
            want = idea ? "idea" : "",
            system = withShotAndLog ? Cut(SystemText(), 2000) : ""
        };
        StartCoroutine(Send(body, withShotAndLog && !idea ? shotPng : null, withShotAndLog && !idea ? LogText() : null, true));
    }

    IEnumerator Send(ReportBody body, byte[] png, string log, bool fromPanel)
    {
        if (fromPanel) status = "Wird gesendet ...";
        using (var req = new UnityWebRequest(Api("game/report"), "POST"))
        {
            req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(JsonUtility.ToJson(body)));
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", "application/json; charset=utf-8");
            req.SetRequestHeader("X-Api-Key", apiKey);
            yield return req.SendWebRequest();
            if (req.responseCode == 401 || req.responseCode == 403)
            {
                apiKey = ""; PlayerPrefs.DeleteKey(PrefKey); PlayerPrefs.Save();
                if (fromPanel) status = "Die Verbindung zum Portal ist nicht mehr gültig. Bitte neu verbinden.";
                yield break;
            }
            if (req.responseCode != 200)
            {
                ErrorResponse err = null;
                try { err = JsonUtility.FromJson<ErrorResponse>(req.downloadHandler.text); } catch (Exception) { }
                if (fromPanel) status = (err != null && !string.IsNullOrEmpty(err.error) ? err.error : "Portal nicht erreichbar.") + " Du kannst es nochmals versuchen.";
                yield break;
            }
            var r = JsonUtility.FromJson<ReportResponse>(req.downloadHandler.text);
            if (!r.idea && !r.known)
            {
                if (png != null) yield return PutFile(r.id, "bildschirmfoto.png", "image/png", png);
                if (!string.IsNullOrEmpty(log)) yield return PutFile(r.id, "protokoll.txt", "text/plain", Encoding.UTF8.GetBytes(log));
            }
            if (fromPanel) { status = $"Danke! Gemeldet als {(r.idea ? "Idee" : "Bug")} #{r.id}."; title = text = ""; }
        }
    }

    IEnumerator PutFile(int bugId, string name, string mime, byte[] bytes)
    {
        using (var req = new UnityWebRequest(Api($"bugs/{bugId}/files?name={UnityWebRequest.EscapeURL(name)}"), "PUT"))
        {
            req.uploadHandler = new UploadHandlerRaw(bytes);
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", mime);
            req.SetRequestHeader("X-Api-Key", apiKey);
            yield return req.SendWebRequest();
        }
    }

    // ------------------------------------------------------------ Errors / crashes

    void OnLog(string condition, string stackTrace, LogType type)
    {
        logTail.Enqueue($"[{type}] {condition}");
        while (logTail.Count > 400) logTail.Dequeue();
        if (type != LogType.Exception || !autoSendErrors || !IsLinked) return;
        var sig = Signature(condition, stackTrace);
        if (!sentSignatures.Add(sig)) return; // once per run; the portal merges repeats across runs
        var body = new ReportBody
        {
            kind = "crash",
            severity = "hoch",
            title = Cut("Absturz: " + condition.Replace('\n', ' '), 150),
            description = Cut("**Automatisch gemeldete Ausnahme.**\n\n```\n" + condition + "\n" + stackTrace + "\n```", 3000), // <= 3000, see README
            signature = sig,
            build = Cut(buildLabel, 80),
            system = Cut(SystemText(), 2000)
        };
        StartCoroutine(Send(body, null, LogText(), false));
    }

    /// <summary>Stable signature (32 hex chars): MD5 of message + top 3 stack lines without digits/whitespace.</summary>
    public static string Signature(string message, string stackTrace, int topLines = 3)
    {
        var sb = new StringBuilder(message ?? "");
        var lines = (stackTrace ?? "").Split('\n');
        for (int i = 0; i < Math.Min(topLines, lines.Length); i++) sb.Append(lines[i]);
        var clean = new StringBuilder();
        foreach (var ch in sb.ToString()) if (!char.IsDigit(ch) && !char.IsWhiteSpace(ch)) clean.Append(ch);
        using (var md5 = MD5.Create())
        {
            var hash = md5.ComputeHash(Encoding.UTF8.GetBytes(clean.ToString()));
            return BitConverter.ToString(hash).Replace("-", "").ToLowerInvariant();
        }
    }

    // ------------------------------------------------------------ Helpers

    string SystemText() =>
        $"Build: {(string.IsNullOrEmpty(buildLabel) ? Application.version : buildLabel)}\n" +
        $"Unity: {Application.unityVersion}\n" +
        $"Betriebssystem: {SystemInfo.operatingSystem}\n" +
        $"Prozessor: {SystemInfo.processorType}\n" +
        $"Grafikkarte: {SystemInfo.graphicsDeviceName}\n" +
        $"Arbeitsspeicher: {SystemInfo.systemMemorySize / 1024} GB\n" +
        $"Auflösung: {Screen.width} x {Screen.height}\n" +
        $"Szene: {UnityEngine.SceneManagement.SceneManager.GetActiveScene().name}\n";

    string LogText() => string.Join("\n", logTail.ToArray());

    static string Cut(string s, int max) => string.IsNullOrEmpty(s) ? "" : (s.Length <= max ? s : s.Substring(0, max));

    // JsonUtility serializes every field; empty strings are fine for the portal.
    // The response classes are filled by JsonUtility via reflection (no CS0649 for projects with warnings as errors).
#pragma warning disable 0649
    [Serializable] class ReportBody { public string title, description, severity = "mittel", build, want, system, kind = "bug", signature; }
    [Serializable] class ReportResponse { public int id; public bool known, reopened, idea; public string url; }
    [Serializable] class LinkResponse { public bool ready; public string key, name; }
    [Serializable] class ErrorResponse { public string error; }
#pragma warning restore 0649
}
