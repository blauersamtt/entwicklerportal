# Gildwerk telemetry for Godot 4. Add as Autoload (Project > Project Settings > Globals), name "GildwerkTelemetry".
# Measures play time per session and reports it to the portal: start, a heartbeat every minute, end, and - at the next
# start - a crash if the last session did not end cleanly. Without network the reports wait in user://gildwerk_queue.jsonl.
# Key: the one GildwerkReport stored when the player linked the game (user://gildwerk.cfg, [portal] key); for internal
# test builds you may set the restricted GAME key of the project in game_key. Never put any other key into a game.
# Privacy: GildwerkTelemetry.set_enabled(false) (e.g. from your options menu) sends nothing and deletes the queue.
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

var session := ""
var played := 0.0
var opened := 0.0
var errors := 0
var matches := 0
var _next_beat := 0.0
var _busy := false
var _pending: Array = []


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().set_auto_accept_quit(false)
	if not is_enabled():
		return
	if FileAccess.file_exists(MARKER):
		var old := FileAccess.get_file_as_string(MARKER)
		if old.length() > 2:
			var data = JSON.parse_string(old)
			if data is Dictionary:
				data["state"] = "crash"
				_send("game/session", data)
	session = "%08x%08x%08x%08x" % [randi(), randi(), randi(), Time.get_ticks_usec() & 0x7fffffff]
	_next_beat = beat_seconds
	_send("game/session", _body("start"))
	_write_marker()


func _process(delta: float) -> void:
	if session == "":
		return
	opened += delta
	if not get_tree().paused and DisplayServer.window_is_focused():
		played += delta
	if opened >= _next_beat:
		_next_beat = opened + beat_seconds
		_write_marker()
		if is_enabled():
			_send("game/session", _body("beat"))


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		if session != "" and is_enabled():
			_send("game/session", _body("end"))
			await get_tree().create_timer(1.5).timeout
		DirAccess.remove_absolute(ProjectSettings.globalize_path(MARKER))
		get_tree().quit()


# ---------- public API
func is_enabled() -> bool:
	var cfg := ConfigFile.new()
	cfg.load(CFG)
	return bool(cfg.get_value("telemetry", "enabled", telemetry_default))


func set_enabled(on: bool) -> void:
	var cfg := ConfigFile.new()
	cfg.load(CFG)
	cfg.set_value("telemetry", "enabled", on)
	cfg.save(CFG)
	if not on:
		for f in [QUEUE, MARKER]:
			if FileAccess.file_exists(f):
				DirAccess.remove_absolute(ProjectSettings.globalize_path(f))


func error_happened() -> void:
	errors += 1


func match_done() -> void:
	matches += 1


func report_event(event_name: String, value: float = 1.0) -> void:
	if session == "" or not is_enabled():
		return
	_send("game/events", {"session": session, "events": [{"name": event_name.left(40), "value": value}]})


# ---------- internals
func _key() -> String:
	var cfg := ConfigFile.new()
	if cfg.load(CFG) == OK:
		var k: String = cfg.get_value("portal", "key", "")
		if k != "":
			return k
	return game_key


func _body(state: String) -> Dictionary:
	var b := {"session": session, "state": state, "seconds": int(played), "open_seconds": int(opened), "build": build_label,
		"version": str(ProjectSettings.get_setting("application/config/version", "")), "platform": OS.get_name().to_lower(),
		"engine": "godot", "errors": errors, "matches": matches, "test": test_run}
	var cfg := ConfigFile.new()
	if cfg.load(CFG) == OK and str(cfg.get_value("portal", "name", "")) != "":
		b["player"] = str(cfg.get_value("portal", "name", ""))
	return b


func _write_marker() -> void:
	var f := FileAccess.open(MARKER, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(_body("beat")))


func _enqueue(path: String, body: Dictionary) -> void:
	var lines: Array = []
	if FileAccess.file_exists(QUEUE):
		lines = Array(FileAccess.get_file_as_string(QUEUE).split("\n", false))
	lines.append(JSON.stringify({"path": path, "body": body}))
	if lines.size() > QUEUE_MAX:
		lines = lines.slice(lines.size() - QUEUE_MAX)
	var f := FileAccess.open(QUEUE, FileAccess.WRITE)
	if f:
		f.store_string("\n".join(PackedStringArray(lines)) + "\n")


func _flush() -> void:
	if not FileAccess.file_exists(QUEUE):
		return
	var lines := FileAccess.get_file_as_string(QUEUE).split("\n", false)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(QUEUE))
	for line in lines:
		var it = JSON.parse_string(line)
		if it is Dictionary and it.has("path") and it.has("body"):
			_pending.append(it)


func _send(path: String, body: Dictionary) -> void:
	if _key() == "":
		return
	_pending.append({"path": path, "body": body})
	if not _busy:
		_next_request()


func _next_request() -> void:
	if _pending.is_empty():
		_busy = false
		return
	_busy = true
	var it: Dictionary = _pending.pop_front()
	var http := HTTPRequest.new()
	http.timeout = 10.0
	add_child(http)
	http.request_completed.connect(func(result: int, code: int, _h: PackedStringArray, _b: PackedByteArray) -> void:
		http.queue_free()
		if result != HTTPRequest.RESULT_SUCCESS or code == 429 or code >= 500:
			_enqueue(it["path"], it["body"])
		elif not FileAccess.file_exists(QUEUE) or _pending.size() > 0:
			pass
		else:
			_flush()
		_next_request())
	var headers := PackedStringArray(["Content-Type: application/json", "X-Api-Key: " + _key()])
	if project != "":
		headers.append("X-K9-Project: " + project)
	var err := http.request(portal_url.trim_suffix("/") + "/api/" + it["path"], headers, HTTPClient.METHOD_POST, JSON.stringify(it["body"]))
	if err != OK:
		http.queue_free()
		_enqueue(it["path"], it["body"])
		_next_request()
