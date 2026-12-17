"""PNG aus SVG/HTML mit Edge headless (ohne Fremdpakete). Wartet, bis die Datei geschrieben ist."""
import os, shutil, subprocess, sys, time, tempfile, struct, zlib

EDGE = None
for c in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"):
    if os.path.isfile(c):
        EDGE = c
PROFILE = os.path.join(tempfile.gettempdir(), "gw-brand-edge")


def _kill_tree(pid):
    subprocess.run(["taskkill", "/PID", str(pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def shot(html_path, out_png, w, h, transparent=True, scale=1):
    """Ein Edge-Aufruf mit eigenem, frischem Profil; wartet, bis Edge sich beendet und das Bild geschrieben ist."""
    if os.path.exists(out_png):
        os.remove(out_png)
    prof = tempfile.mkdtemp(prefix="gw-brand-edge-")
    args = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
            "--disable-extensions", "--user-data-dir=" + prof, "--force-device-scale-factor=%s" % scale,
            "--window-size=%d,%d" % (w, h), "--screenshot=" + out_png]
    if transparent:
        args.append("--default-background-color=00000000")
    args.append("file:///" + os.path.abspath(html_path).replace("\\", "/"))
    p = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    t0, last = time.time(), -1
    try:
        while time.time() - t0 < 40:
            if os.path.exists(out_png):
                sz = os.path.getsize(out_png)
                if sz > 0 and sz == last and p.poll() is not None:
                    return out_png
                last = sz
            elif p.poll() is not None and time.time() - t0 > 15:
                break
            time.sleep(0.3)
        if os.path.exists(out_png) and os.path.getsize(out_png) > 0:
            return out_png
        raise RuntimeError("Kein Bild: " + out_png)
    finally:
        if p.poll() is None:
            _kill_tree(p.pid)
        shutil.rmtree(prof, ignore_errors=True)


def svg_page(svg, w, h, bg="transparent"):
    return ('<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:%s;overflow:hidden}'
            'svg{display:block;width:%dpx;height:%dpx}</style></head><body>%s</body></html>') % (bg, w, h, svg)


def svg_to_png(svg_text, out_png, w, h, transparent=True, bg="transparent"):
    """Rendert in ein Fenster von mindestens 600 × 600 px und schneidet dann auf w × h zu (kleine Fenster sind unzuverlässig)."""
    tmp = out_png + ".tmp.html"
    raw = out_png + ".raw.png"
    with open(tmp, "w", encoding="utf-8") as fh:
        fh.write(svg_page(svg_text, w, h, bg))
    try:
        for attempt in range(3):
            try:
                shot(tmp, raw, max(w, 600), max(h, 600), transparent)
                break
            except RuntimeError:
                if attempt == 2:
                    raise
        width, height, px = png_read(raw)
        if (width, height) != (w, h):
            px = [row[:w * 4] for row in px[:h]]
        png_write(out_png, w, h, px)
    finally:
        for p in (tmp, raw):
            if os.path.exists(p):
                os.remove(p)
    return out_png


def png_read(path):
    """Liest 8-Bit-PNG (RGB oder RGBA, ohne Zeilensprung) in Zeilen aus RGBA-Bytes."""
    with open(path, "rb") as fh:
        d = fh.read()
    assert d[:8] == b"\x89PNG\r\n\x1a\n"
    i, idat, w = 8, b"", 0
    while i < len(d):
        n, t = struct.unpack(">I4s", d[i:i + 8])
        c = d[i + 8:i + 8 + n]
        if t == b"IHDR":
            w, h, bd, ct, _, _, il = struct.unpack(">IIBBBBB", c)
            assert bd == 8 and il == 0 and ct in (2, 6), (bd, ct, il)
        elif t == b"IDAT":
            idat += c
        i += 12 + n
    bpp = 4 if ct == 6 else 3
    raw = zlib.decompress(idat)
    stride = w * bpp
    rows, prev = [], bytearray(stride)
    p = 0
    for _ in range(h):
        ft = raw[p]; line = bytearray(raw[p + 1:p + 1 + stride]); p += 1 + stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0
            b = prev[x]
            c = prev[x - bpp] if x >= bpp else 0
            if ft == 1: line[x] = (line[x] + a) & 255
            elif ft == 2: line[x] = (line[x] + b) & 255
            elif ft == 3: line[x] = (line[x] + ((a + b) >> 1)) & 255
            elif ft == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        prev = line
        if bpp == 3:
            out = bytearray()
            for x in range(w):
                out += line[x * 3:x * 3 + 3] + b"\xff"
            rows.append(out)
        else:
            rows.append(line)
    return w, h, rows


def png_write(path, w, h, rows):
    def chunk(t, c):
        return struct.pack(">I", len(c)) + t + c + struct.pack(">I", zlib.crc32(t + c) & 0xffffffff)
    raw = b"".join(b"\x00" + bytes(r) for r in rows)
    with open(path, "wb") as fh:
        fh.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
                 + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def png_size(path):
    with open(path, "rb") as fh:
        d = fh.read(32)
    assert d[:8] == b"\x89PNG\r\n\x1a\n"
    return struct.unpack(">II", d[16:24])
