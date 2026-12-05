"""Convert the A6 roll-fold editor state (318x154 sheet) to an A4 roll-fold (303x216 sheet: 297x210 + 3 mm bleed).
Panels: outside p5 97 | p6 100 | p1 100, inside p2 100 | p3 100 | p4 97.
python3 to_a4.py state-in.json state-out.json
"""
import json
import re
import sys

src, dst = sys.argv[1], sys.argv[2]
S = json.load(open(src))
B, H_OLD, H_NEW = 3, 148, 210
S["size"] = [303, 216]

GEO = {  # id: (old panel x, old w, old trim-left, new x, new w, new trim-left, trim width new)
    "p5": (0, 105, 3, 0, 100, 3, 97), "p6": (105, 105, 0, 100, 100, 0, 100), "p1": (210, 108, 0, 200, 103, 0, 100),
    "p2": (0, 108, 3, 0, 103, 3, 100), "p34": (108, 210, 0, 103, 200, 0, 197),
}
s = 0.952
G = "url(#goldDk)"


def frame_svg(w, h):
    return (f'<g><rect x="0" y="0" width="{w}" height="{h}" fill="none" stroke="{G}" stroke-width=".6"></rect>'
            f'<rect x="1.6" y="1.6" width="{w-3.2}" height="{h-3.2}" fill="none" stroke="{G}" stroke-width=".22"></rect></g>')


def photo_svg(href, w, h):
    return (f'<g><rect x="0" y="0" width="{w}" height="{h}" fill="#FFF8EC"></rect>'
            f'<image href="{href}" x="1.6" y="1.6" width="{w-3.2}" height="{h-3.2}" preserveAspectRatio="xMidYMid slice"></image>'
            f'<rect x="0" y="0" width="{w}" height="{h}" fill="none" stroke="{G}" stroke-width=".55"></rect>'
            f'<rect x="1.1" y="1.1" width="{w-2.2}" height="{h-2.2}" fill="none" stroke="{G}" stroke-width=".2"></rect></g>')


def set_box(e, x, y, w, h):
    e.update(x=round(x, 2), y=round(y, 2), w=round(w, 2), h=round(h, 2))


for sh in S["sheets"]:
    for pn in sh["panels"]:
        ox, ow, otl, nx, nw, ntl, ntw = GEO[pn["id"]]
        pn["x"], pn["w"] = nx, nw
        for e in pn["els"]:
            x, y, w, h = e["x"], e["y"], e["w"], e["h"]
            nxp = ntl + (x - otl) * s
            # cover-tied elements on p1/p6 scale uniformly from the top (they follow the cover artwork)
            cover_tied = e.get("src", "").endswith(("cover-v2.webp", "cover-mirror.webp", "roses-fold.webp")) or e.get("id") == "addr"
            if cover_tied:
                k = 103 / 108
                set_box(e, x * k, y * k, w * k, h * k)
                continue
            cy = y + h / 2
            t = (cy - B) / H_OLD
            if t < 0.22:
                ny = B + (y - B) * s
            elif t > 0.78:
                ny = (B + H_NEW) - ((B + H_OLD) - (y + h)) * s - h * s
            else:
                ny = B + t * H_NEW - h * s / 2
            set_box(e, nxp, ny, w * s, h * s)

# ---- frames: rebuild at the new panel size (inset 6.5 mm from trim)
P = {pn["id"]: pn for sh in S["sheets"] for pn in sh["panels"]}
for pid, fid in (("p5", "e0"), ("p2", "e27"), ("p34", "e37")):
    ox, ow, otl, nx, nw, ntl, ntw = GEO[pid]
    e = next(e for e in P[pid]["els"] if e["id"] == fid)
    fw, fh = ntw - 13, H_NEW - 13
    e.update(kind="svg", vb=[0, 0, fw, fh], svg=frame_svg(fw, fh), img=None)
    set_box(e, ntl + 6.5, B + 6.5, fw, fh)

# ---- spread (p34): full-bleed garden, fade, re-laid photo frames and captions
els = {e["id"]: e for e in P["p34"]["els"]}
set_box(els["e57"], 0, 0, 200, 216)
fade = els["e34"]; fade.update(vb=[0, 0, 200, 140], svg='<rect x="0" y="0" width="200" height="140" fill="url(#fadeB)"></rect>'); set_box(fade, 0, 76, 200, 140)


def photo(eid, x, y, w, h):
    e = els[eid]
    href = re.search(r'<image href="([^"]+)"', e["svg"]).group(1)
    e.update(vb=[0, 0, w, h], svg=photo_svg(href, w, h))
    set_box(e, x, y, w, h)


photo("e43", 10, 32, 37, 138)    # tall left (waiter)
photo("e46", 151, 32, 37, 138)   # tall right (serving)
photo("e44", 53, 116, 43, 54)    # chaat
photo("e45", 102, 116, 43, 54)   # shooters
rib = els["e42"]; set_box(rib, 56, 14, 86, 10.2)
set_box(els["e53"], 59, 16.6, 80, 4)
set_box(els["e54"], 51, 92, 47, 7); set_box(els["e55"], 100, 92, 47, 7)
set_box(els["e47"], 53, 104, 43, 4.7); set_box(els["e48"], 102, 104, 43, 4.7)
cp = els["e35"]; cp.update(vb=[0, 0, 96, 26], svg='<rect x="0" y="0" width="96" height="26" rx="5" fill="#FBF0DC" fill-opacity=".9" filter="url(#soft)"></rect>'); set_box(cp, 51, 88, 96, 26)
cl = els["e36"]; cl.update(vb=[0, 0, 110, 14], svg='<rect x="0" y="0" width="110" height="14" rx="4" fill="#FBF0DC" fill-opacity=".85" filter="url(#soft)"></rect>'); set_box(cl, 44, 180, 110, 14)
set_box(els["e56"], 44, 183, 110, 8)

json.dump(S, open(dst, "w"))
print("ok", dst)
