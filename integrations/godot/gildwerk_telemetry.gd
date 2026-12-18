# Gildwerk telemetry for Godot 4. Add as Autoload (Project > Project Settings > Globals), name "GildwerkTelemetry".
# Measures play time per session and reports it to the portal: start, a heartbeat every minute, end, and - at the next
# start - a crash if the last session did not end cleanly.
# Time comes from the wall clock (Time.get_ticks_usec), independent of frame rate and Engine.time_scale. A paused tree
# (get_tree().paused), set_paused(true) and an inactive window count as open, not as played. Loading screens count;
# gaps longer than 5 minutes (standby, debugger) are not counted.
# Every way of quitting counts as a clean end: closing the window, get_tree().quit() (e.g. your quit button) and the
# idiom get_tree().root.propagate_notification(NOTIFICATION_WM_CLOSE_REQUEST). The end report is saved first and then
# sent; without network it waits in user://gildwerk_queue.jsonl and follows at the next start (reports are sent in order).
# Key: the one GildwerkReport stored when the player linked the game (user://gildwerk.cfg, [portal] key); for internal
# test builds you may set the restricted GAME key of the project in game_key. Never put any other key into a game.
# Without a key nothing is sent and nothing is queued on disk; reports of the running session wait in memory until a key
# exists (e.g. the player links the game with F8 or game_key is set later).
# Every session report carries "started" (UTC start time) and every event an "id": a session delivered later from the
# queue keeps its real date, and an event sent twice (e.g. after a timeout) is counted once.
# Privacy: GildwerkTelemetry.set_enabled(false) (e.g. from your options menu) sends nothing more and deletes the queue;
# set_enabled(true) starts a new session.
extends Node

@export var portal_url := "<PORTAL_URL>"   # e.g. https://portal.example.com (no trailing /api)
@export var game_key := ""                 # only the restricted game key, only for internal test builds
@export var project := ""                  # project in the portal; empty = the project the key belongs to
@export var build_label := ""              # build label as in the portal
@export var test_run := false              # trial runs are not counted in the statistics
@export var telemetry_default := true      # default of the privacy switch
@export var beat_seconds := 60.0

const CFG := "user://gildwerk.cfg"
const QUEUE := "user://gildwerk_queue.jsonl"
const MARKER := "user://gildwerk_session.json"
const QUEUE_MAX := 200
const MAX_GAP := 300.0          # seconds; longer gaps are not counted
const RETRY_MSEC := 15000       # after a network error, try again after 15 s
const QUIT_BUDGET_MSEC := 2000  # at most this long the end report may delay quitting

var session := ""
var started_utc := ""           # wall clock of the session start (UTC): reports sent later keep their real date
var played := 0.0
var opened := 0.0
var errors := 0
var matches := 0
var _next_beat := 0.0
var _last_usec := 0
var _paused := false
var _outbox: Array = []         # [{id, path, body}] in order; the first one may be on its way
var _next_id := 1
var _in_flight := 0
var _retry_at := 0
var _http: HTTPRequest
var _cfg_key := ""
var _cfg_checked := -100000
var _finished := false


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_last_usec = Time.get_ticks_usec()
	_http = HTTPRequest.new()
	_http.timeout = 10.0
	add_child(_http)
	_http.request_completed.connect(_on_request_completed)
	if not is_enabled():
		return
	_load_queue()
	if FileAccess.file_exists(MARKER):
		var data = JSON.parse_string(FileAccess.get_file_as_string(MARKER))
		if data is Dictionary and str(data.get("session", "")) != "":
			data["state"] = "crash"
			_send("game/session", data)
	_start_session()


func _start_session() -> void:
	session = "%08x%08x%08x%08x" % [randi(), randi(), randi(), Time.get_ticks_usec() & 0x7fffffff]
	started_utc = Time.get_datetime_string_from_system(true) + "Z"  # e.g. 2026-12-17T09:30:00Z
	played = 0.0
	opened = 0.0
	errors = 0
	matches = 0
	_next_beat = maxf(beat_seconds, 10.0)
	_last_usec = Time.get_ticks_usec()
	_send("game/session", _body("start"))
	_write_marker()


func _process(_delta: float) -> void:
	if session == "":
		_last_usec = Time.get_ticks_usec()
	else:
		_advance()
		if opened >= _next_beat:
			_next_beat = opened + maxf(beat_seconds, 10.0)
			_write_marker()
			if is_enabled():
				_send("game/session", _body("beat"))
			if _outbox.size() > 1:
				_save_queue()  # a backlog is waiting (no network or no key yet): keep it safe on disk
	_pump()


func _advance() -> void:
	var now := Time.get_ticks_usec()
	var step := (now - _last_usec) / 1000000.0
	_last_usec = now
	if step < 0.0 or step > MAX_GAP:
		step = 0.0
	opened += step
	if not _paused and not get_tree().paused and DisplayServer.window_is_focused():
		played += step


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED and session != "":
		# Mobile: the system may end the app in the background without a quit; keep everything on disk.
		_advance()
		_write_marker()
		_save_queue()


func _exit_tree() -> void:
	# Runs on every clean quit (window closed, get_tree().quit(), propagate_notification idiom), not after a crash.
	if _finished:
		return
	_finished = true
	if session != "" and is_enabled():
		_advance()
		_outbox.append({"id": _next_id, "path": "game/session", "body": _body("end")})
		_next_id += 1
	_save_queue()  # first on disk: whatever does not arrive below follows at the next start
	if FileAccess.file_exists(MARKER):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(MARKER))
	session = ""
	var until := Time.get_ticks_msec() + QUIT_BUDGET_MSEC
	while not _outbox.is_empty() and _key() != "" and Time.get_ticks_msec() < until:
		var it: Dictionary = _outbox[0]
		var code := _post_now(it["path"], it["body"], until)
		if code == 0 or code == 429 or code >= 500:
			break
		_outbox.pop_front()
		_save_queue()


# ---------- public API
func is_enabled() -> bool:
	var cfg := ConfigFile.new()
	cfg.load(CFG)
	return bool(cfg.get_value("telemetry", "enabled", telemetry_default))


func set_enabled(on: bool) -> void:
	var was_on := is_enabled()
	var cfg := ConfigFile.new()
	cfg.load(CFG)
	cfg.set_value("telemetry", "enabled", on)
	cfg.save(CFG)
	if not on:
		# Nothing more leaves the game; the portal keeps the session as "running" with the last heartbeat.
		_outbox.clear()
		session = ""
		for f in [QUEUE, MARKER]:
			if FileAccess.file_exists(f):
				DirAccess.remove_absolute(ProjectSettings.globalize_path(f))
	elif not was_on and session == "" and not _finished:
		_start_session()


## Pause menu that does not pause the tree: time counts as open, not as played.
func set_paused(paused: bool) -> void:
	_paused = paused


func error_happened() -> void:
	errors += 1


func match_done() -> void:
	matches += 1


func report_event(event_name: String, value: float = 1.0) -> void:
	if session == "" or not is_enabled():
		return
	# The id makes the event unique: sent twice (e.g. after a timeout although it arrived), it is counted once.
	var ev_id := "%08x%08x%08x" % [randi(), randi(), Time.get_ticks_usec() & 0x7fffffff]
	_send("game/events", {"session": session, "events": [{"id": ev_id, "name": event_name.left(40), "value": value}]})


# ---------- internals
func _key() -> String:
	# The file is read at most every 2 seconds (the player may link the game while playing).
	if Time.get_ticks_msec() - _cfg_checked > 2000:
		_cfg_checked = Time.get_ticks_msec()
		var cfg := ConfigFile.new()
		_cfg_key = str(cfg.get_value("portal", "key", "")) if cfg.load(CFG) == OK else ""
	return _cfg_key if _cfg_key != "" else game_key


func _base_url() -> String:
	var u := portal_url.strip_edges().trim_suffix("/").trim_suffix("/api")
	if u.begins_with("https://") or u.begins_with("http://localhost") or u.begins_with("http://127.0.0.1") or u.begins_with("http://[::1]"):
		return u
	return ""  # placeholder, empty or plain http to another host: nothing is sent


func _body(state: String) -> Dictionary:
	var b := {"session": session, "state": state, "seconds": int(played), "open_seconds": int(opened), "build": build_label,
		"version": str(ProjectSettings.get_setting("application/config/version", "")), "platform": OS.get_name().to_lower(),
		"engine": "godot", "errors": errors, "matches": matches, "test": test_run}
	if started_utc != "":
		b["started"] = started_utc
	var cfg := ConfigFile.new()
	if cfg.load(CFG) == OK and str(cfg.get_value("portal", "name", "")) != "":
		b["player"] = str(cfg.get_value("portal", "name", ""))
	return b


func _write_marker() -> void:
	var f := FileAccess.open(MARKER, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(_body("beat")))


func _send(path: String, body: Dictionary) -> void:
	_outbox.append({"id": _next_id, "path": path, "body": body})
	_next_id += 1
	var keep := 1 if _in_flight != 0 else 0  # never drop the request that is on its way
	while _outbox.size() > QUEUE_MAX:
		_outbox.remove_at(keep)
	_pump()


func _pump() -> void:
	if _in_flight != 0 or _finished or _outbox.is_empty() or Time.get_ticks_msec() < _retry_at:
		return
	var base := _base_url()
	var key := _key()
	if base == "" or key == "":
		return  # waits in memory until a key exists
	var it: Dictionary = _outbox[0]
	_in_flight = it["id"]
	var err := _http.request(base + "/api/" + it["path"], _headers(key), HTTPClient.METHOD_POST, JSON.stringify(it["body"]))
	if err != OK:
		_done(_in_flight, true)


func _headers(key: String) -> PackedStringArray:
	var headers := PackedStringArray(["Content-Type: application/json", "X-Api-Key: " + key])
	if project != "":
		headers.append("X-K9-Project: " + project)
	return headers


func _on_request_completed(result: int, code: int, _h: PackedStringArray, _b: PackedByteArray) -> void:
	if _in_flight == 0:
		return
	# no network or server error: try again later; other 4xx: rejected for good (bad data does not get better)
	_done(_in_flight, result != HTTPRequest.RESULT_SUCCESS or code == 0 or code == 429 or code >= 500)


func _done(id: int, retry: bool) -> void:
	_in_flight = 0
	if _finished:
		return
	if retry:
		_retry_at = Time.get_ticks_msec() + RETRY_MSEC
		_save_queue()
		return
	for i in _outbox.size():
		if _outbox[i]["id"] == id:
			_outbox.remove_at(i)
			break
	if _outbox.is_empty() or FileAccess.file_exists(QUEUE):
		_save_queue()  # keep the copy on disk in step, so nothing is sent twice after a crash
	_pump.call_deferred()


func _load_queue() -> void:
	if not FileAccess.file_exists(QUEUE):
		return
	for line in FileAccess.get_file_as_string(QUEUE).split("\n", false):
		var it = JSON.parse_string(line)
		if it is Dictionary and it.has("path") and it.get("body") is Dictionary:
			_outbox.append({"id": _next_id, "path": str(it["path"]), "body": it["body"]})
			_next_id += 1
	while _outbox.size() > QUEUE_MAX:
		_outbox.pop_front()


func _save_queue() -> void:
	if _outbox.is_empty() or _key() == "" or not is_enabled():
		# Without a key nothing is kept on disk: reports of an unlinked game are not collected.
		if FileAccess.file_exists(QUEUE):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(QUEUE))
		return
	var lines := PackedStringArray()
	for it in _outbox:
		lines.append(JSON.stringify({"path": it["path"], "body": it["body"]}))
	var f := FileAccess.open(QUEUE, FileAccess.WRITE)
	if f:
		f.store_string("\n".join(lines) + "\n")


## Blocking POST for the moment of quitting (no frames follow). Returns the HTTP status, 0 = no answer.
func _post_now(path: String, body: Dictionary, until_msec: int) -> int:
	var base := _base_url()
	if base == "":
		return 0
	var tls := base.begins_with("https://")
	var rest := base.substr(8 if tls else 7)
	var slash := rest.find("/")
	var hostport := rest if slash < 0 else rest.substr(0, slash)
	var prefix := "" if slash < 0 else rest.substr(slash)
	var host := hostport
	var port := 443 if tls else 80
	if hostport.begins_with("["):
		var close := hostport.find("]")
		host = hostport.substr(1, close - 1)
		if hostport.length() > close + 2 and hostport[close + 1] == ":":
			port = int(hostport.substr(close + 2))
	elif hostport.contains(":"):
		host = hostport.get_slice(":", 0)
		port = int(hostport.get_slice(":", 1))
	var c := HTTPClient.new()
	if c.connect_to_host(host, port, TLSOptions.client() if tls else null) != OK:
		return 0
	while c.get_status() == HTTPClient.STATUS_RESOLVING or c.get_status() == HTTPClient.STATUS_CONNECTING:
		c.poll()
		if Time.get_ticks_msec() > until_msec:
			return 0
		OS.delay_msec(5)
	if c.get_status() != HTTPClient.STATUS_CONNECTED:
		return 0
	if c.request(HTTPClient.METHOD_POST, prefix + "/api/" + path, _headers(_key()), JSON.stringify(body)) != OK:
		return 0
	while c.get_status() == HTTPClient.STATUS_REQUESTING:
		c.poll()
		if Time.get_ticks_msec() > until_msec:
			return 0
		OS.delay_msec(5)
	if not c.has_response():
		return 0
	var code := c.get_response_code()
	while c.get_status() == HTTPClient.STATUS_BODY and Time.get_ticks_msec() <= until_msec:
		c.poll()
		c.read_response_body_chunk()
		OS.delay_msec(1)
	c.close()
	return code
