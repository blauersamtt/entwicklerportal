# Gildwerk report for Godot 4. Add as Autoload (Project > Project Settings > Globals), name "GildwerkReport".
# F8: screenshot + small panel to send a bug or an idea to a Gildwerk portal.
# Linking: the browser opens <PORTAL_URL>/#/verbinden/<code>, the player confirms, the key is stored in user://gildwerk.cfg.
# Errors: call GildwerkReport.report_crash(message, stack) yourself (e.g. from a Logger in Godot 4.5+, see bottom).
# Player-facing texts are Swiss German; translate them freely.
extends Node

@export var portal_url := "<PORTAL_URL>"   # e.g. https://portal.example.com (no trailing /api)
@export var build_label := ""              # label of a build in the portal; empty = newest build
@export var hotkey := KEY_F8
@export var auto_send_errors := false      # only with the player's consent

const CFG := "user://gildwerk.cfg"

var api_key := ""
var player_name := ""
var _shot_png := PackedByteArray()
var _link_code := ""
var _link_until := 0.0
var _sent_signatures := {}

var _layer: CanvasLayer
var _title: LineEdit
var _text: TextEdit
var _idea: CheckBox
var _attach: CheckBox
var _status: Label


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	var cfg := ConfigFile.new()
	if cfg.load(CFG) == OK:
		api_key = cfg.get_value("portal", "key", "")
		player_name = cfg.get_value("portal", "name", "")


func is_linked() -> bool:
	return api_key != ""


func _api(path: String) -> String:
	return portal_url.trim_suffix("/") + "/api/" + path


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and event.keycode == hotkey:
		get_viewport().set_input_as_handled()
		if _layer:
			_close()
		else:
			await RenderingServer.frame_post_draw  # capture before the panel exists
			_shot_png = get_viewport().get_texture().get_image().save_png_to_buffer()
			_open()


# ------------------------------------------------------------ Panel (replace with your own UI if you like)

func _open() -> void:
	_close()
	_layer = CanvasLayer.new()
	_layer.layer = 128
	add_child(_layer)
	var panel := PanelContainer.new()
	panel.set_anchors_preset(Control.PRESET_CENTER)
	panel.custom_minimum_size = Vector2(560, 0)
	panel.position = get_viewport().get_visible_rect().size / 2 - Vector2(280, 200)
	_layer.add_child(panel)
	var box := VBoxContainer.new()
	panel.add_child(box)
	if not is_linked():
		box.add_child(_label("Spiel mit dem Portal verbinden"))
		box.add_child(_label("Einmalig: Der Browser öffnet das Portal, dort anmelden und «Verbinden» drücken."))
		box.add_child(_button("Mit Portal verbinden", start_link))
	else:
		box.add_child(_label("Bug oder Idee melden (%s)" % player_name))
		_title = LineEdit.new()
		_title.placeholder_text = "Kurzer Titel"
		_title.max_length = 160
		box.add_child(_title)
		_text = TextEdit.new()
		_text.placeholder_text = "Was ist passiert? Was hast du erwartet?"
		_text.custom_minimum_size = Vector2(0, 140)
		box.add_child(_text)
		_idea = CheckBox.new()
		_idea.text = "Das ist eine Idee, kein Fehler"
		box.add_child(_idea)
		_attach = CheckBox.new()
		_attach.text = "Bildschirmfoto und Protokoll mitschicken"
		_attach.button_pressed = true
		box.add_child(_attach)
		box.add_child(_button("Senden", func(): submit(_title.text, _text.text, _idea.button_pressed, "mittel", _attach.button_pressed)))
		_title.grab_focus()
	_status = _label("")
	box.add_child(_status)
	box.add_child(_button("Schliessen", _close))


func _close() -> void:
	if _layer:
		_layer.queue_free()
	_layer = null
	_status = null


func _label(t: String) -> Label:
	var l := Label.new()
	l.text = t
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


func _button(t: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = t
	b.pressed.connect(cb)
	return b


func _set_status(t: String) -> void:
	print("[Gildwerk] ", t)
	if _status:
		_status.text = t


# ------------------------------------------------------------ HTTP helper

func _request(url: String, method: int, headers: PackedStringArray, body: PackedByteArray = PackedByteArray()) -> Dictionary:
	var http := HTTPRequest.new()
	add_child(http)
	var err := http.request_raw(url, headers, method, body)
	if err != OK:
		http.queue_free()
		return {"code": 0, "json": null}
	var res: Array = await http.request_completed  # [result, code, headers, body]
	http.queue_free()
	var text := (res[3] as PackedByteArray).get_string_from_utf8()
	return {"code": res[1], "json": JSON.parse_string(text) if text != "" else null}


# ------------------------------------------------------------ Linking

func start_link() -> void:
	var c := Crypto.new()
	_link_code = c.generate_random_bytes(16).hex_encode()  # 32 hex chars; the portal accepts 24..64
	_link_until = Time.get_ticks_msec() / 1000.0 + 600.0
	OS.shell_open(portal_url.trim_suffix("/") + "/#/verbinden/" + _link_code)
	_set_status("Der Browser ist offen. Dort anmelden und «Verbinden» drücken.")
	var code := _link_code
	while code == _link_code and Time.get_ticks_msec() / 1000.0 < _link_until:
		await get_tree().create_timer(2.0, true, false, true).timeout
		var r := await _request(_api("game/link?code=" + code), HTTPClient.METHOD_GET, PackedStringArray())
		if r.code == 200 and r.json is Dictionary and r.json.get("ready", false):
			api_key = r.json.key
			player_name = r.json.name
			var cfg := ConfigFile.new()  # plain text; use OS secure storage if you need more
			cfg.load(CFG)  # keep other sections (e.g. the telemetry switch)
			cfg.set_value("portal", "key", api_key)
			cfg.set_value("portal", "name", player_name)
			cfg.save(CFG)
			_link_code = ""
			if _layer:
				_open()
			_set_status("Verbunden als %s." % player_name)
			return
	if code == _link_code:
		_link_code = ""
		_set_status("Zeit abgelaufen. Bitte nochmals verbinden.")


# ------------------------------------------------------------ Sending

## Send a bug (idea=false) or an idea. severity: blocker|hoch|mittel|niedrig.
func submit(title: String, description: String, idea := false, severity := "mittel", with_shot_and_log := true) -> void:
	if not is_linked():
		_set_status("Noch nicht mit dem Portal verbunden.")
		return
	if title.strip_edges().length() < 3:
		_set_status("Bitte einen Titel mit mindestens 3 Zeichen eingeben.")
		return
	var body := {"title": title.strip_edges().left(160), "description": description.left(7000), "severity": severity}
	if build_label != "":
		body.build = build_label.left(80)
	if idea:
		body.want = "idea"
	if with_shot_and_log:
		body.system = _system_text().left(2000)
	_set_status("Wird gesendet ...")
	var png := _shot_png if with_shot_and_log and not idea else PackedByteArray()
	var log_text := _log_tail() if with_shot_and_log and not idea else ""
	var r := await _post_report(body)
	if r.code == 401 or r.code == 403:
		api_key = ""
		var cfg := ConfigFile.new()
		if cfg.load(CFG) == OK and cfg.has_section("portal"):
			cfg.erase_section("portal")  # only the link; the telemetry switch stays
			cfg.save(CFG)
		_set_status("Die Verbindung zum Portal ist nicht mehr gültig. Bitte neu verbinden.")
		return
	if r.code != 200 or not (r.json is Dictionary):
		var why: String = r.json.get("error", "") if r.json is Dictionary else ""
		_set_status((why if why != "" else "Portal nicht erreichbar.") + " Du kannst es nochmals versuchen.")
		return
	var id := int(r.json.id)
	var is_idea: bool = r.json.get("idea", false)
	if not is_idea:
		if png.size() > 0:
			await _put_file(id, "bildschirmfoto.png", "image/png", png)
		if log_text != "":
			await _put_file(id, "protokoll.txt", "text/plain", log_text.to_utf8_buffer())
	_set_status("Danke! Gemeldet als %s #%d." % ["Idee" if is_idea else "Bug", id])


func _post_report(body: Dictionary) -> Dictionary:
	var headers := PackedStringArray(["Content-Type: application/json; charset=utf-8", "X-Api-Key: " + api_key])
	return await _request(_api("game/report"), HTTPClient.METHOD_POST, headers, JSON.stringify(body).to_utf8_buffer())


func _put_file(bug_id: int, file_name: String, mime: String, bytes: PackedByteArray) -> void:
	var headers := PackedStringArray(["Content-Type: " + mime, "X-Api-Key: " + api_key])
	await _request(_api("bugs/%d/files?name=%s" % [bug_id, file_name.uri_encode()]), HTTPClient.METHOD_PUT, headers, bytes)


# ------------------------------------------------------------ Crashes / errors

## Stable signature (32 hex chars): MD5 of message + top stack lines without digits/whitespace.
static func signature(message: String, stack: String, top_lines := 3) -> String:
	var raw := message
	var lines := stack.split("\n")
	for i in mini(top_lines, lines.size()):
		raw += lines[i]
	var clean := ""
	for ch in raw:
		if not (ch >= "0" and ch <= "9") and ch.strip_edges() != "":
			clean += ch
	return clean.md5_text()


## Report an error or crash. Same signature = same bug in the portal (reopened if it was fixed).
func report_crash(message: String, stack := "") -> void:
	if not auto_send_errors or not is_linked():
		return
	var sig := signature(message, stack)
	if _sent_signatures.has(sig):
		return
	_sent_signatures[sig] = true
	var body := {"kind": "crash", "severity": "hoch", "signature": sig,
		"title": ("Absturz: " + message.replace("\n", " ")).left(150),
		"description": ("**Automatisch gemeldeter Fehler.**\n\n```\n%s\n%s\n```" % [message, stack]).left(3000),  # <= 3000, see README
		"system": _system_text().left(2000)}
	if build_label != "":
		body.build = build_label.left(80)
	var r := await _post_report(body)
	if r.code == 200 and r.json is Dictionary and not r.json.get("known", false):
		var log_text := _log_tail()
		if log_text != "":
			await _put_file(int(r.json.id), "absturz-protokoll.txt", "text/plain", log_text.to_utf8_buffer())


# ------------------------------------------------------------ Helpers

func _system_text() -> String:
	var size := get_viewport().get_visible_rect().size
	return "Build: %s\nGodot: %s\nBetriebssystem: %s %s\nProzessor: %s\nGrafikkarte: %s\nAuflösung: %d x %d\nBilder pro Sekunde: %d\nSzene: %s\n" % [
		build_label if build_label != "" else ProjectSettings.get_setting("application/config/version", "?"),
		Engine.get_version_info().string, OS.get_name(), OS.get_version(), OS.get_processor_name(),
		RenderingServer.get_video_adapter_name(), size.x, size.y, Engine.get_frames_per_second(),
		get_tree().current_scene.scene_file_path if get_tree().current_scene else "?"]


func _log_tail(max_bytes := 300 * 1024) -> String:
	# Needs Project Settings > Debug > File Logging enabled (default on desktop).
	var path: String = ProjectSettings.get_setting("debug/file_logging/log_path", "user://logs/godot.log")
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return ""
	var size := f.get_length()
	f.seek(maxi(0, size - max_bytes))
	return f.get_buffer(mini(size, max_bytes)).get_string_from_utf8()


# Godot 4.5+: catch script errors automatically with a custom Logger, e.g. in this file's _ready():
#   OS.add_logger(GildwerkLogger.new(self))
# class GildwerkLogger extends Logger:
#     var owner_node
#     func _init(n): owner_node = n
#     func _log_error(function, file, line, code, rationale, editor_notify, error_type, script_backtraces):
#         owner_node.call_deferred("report_crash", str(rationale if rationale != "" else code), "%s:%d %s" % [file, line, function])
