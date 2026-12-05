"""Hand layout for the A4 roll-fold (after to_a4.py). Positions in mm, panel-relative.
python3 a4_layout.py state-a4.json state-a4b.json
"""
import json
import re
import sys

S = json.load(open(sys.argv[1]))
P = {pn["id"]: pn for sh in S["sheets"] for pn in sh["panels"]}
G = "url(#goldDk)"


def E(pid):
    return {e["id"]: e for e in P[pid]["els"]}


def box(e, x=None, y=None, w=None, h=None):
    for k, v in (("x", x), ("y", y), ("w", w), ("h", h)):
        if v is not None:
            e[k] = round(v, 2)


def fs(e, pt, extra=None):
    st = re.sub(r"font-size:[^;]+;?", "", e.get("style", "")).strip(";")
    e["style"] = (st + ";" if st else "") + f"font-size:{pt}pt" + (";" + extra if extra else "")


def divider(e, cx, y, half):
    w = half * 2 + 3.5
    e.update(vb=[-w / 2, -2.5, w, 5], svg=re.sub(r'translate\([^)]*\)', 'translate(0 0)', e["svg"]))
    box(e, cx - w / 2, y, w, 5)


# ---------------- page 5 (tuck-in, 97 wide, trim x 3..100)
e = E("p5"); cx = 3 + 97 / 2
box(e["e11"], 3, 20, 97); fs(e["e11"], 36)
box(e["e12"], 3, 35.5, 97); fs(e["e12"], 11.5, "letter-spacing:.14em")
divider(e["e5"], cx, 43, 22)
ov = e["e6"]; ov["svg"] = re.sub(r'rx="29" ry="20"', 'rx="29" ry="20"', ov["svg"]); box(ov, cx - 38, 51, 76, 54.2)
divider(e["e7"], cx, 113, 22)
box(e["e13"], 14, 122, 75); fs(e["e13"], 11.5, "line-height:1.35")
box(e["e14"], 13, 141, 80); fs(e["e14"], 11, "line-height:1.6")
box(e["e15"], 3, 176, 97); fs(e["e15"], 19)

# ---------------- page 6 (back, 100 wide)
e = E("p6"); cx = 47
box(e["e16"], cx - 34, 12, 68); fs(e["e16"], 30)
box(e["e17"], cx - 34, 25.5, 68); fs(e["e17"], 10.5, "letter-spacing:.12em")
divider(e["e8"], cx, 32.5, 25)
box(e["v_head"], cx - 40, 41, 80); fs(e["v_head"], 7, "letter-spacing:.2em")
grid = ["v_doubletree", "v_hilton", "v_radisson-blu", "v_crowne-plaza", "v_fairmont", "v_macdonald", "v_murrayshall",
        "v_turnberry", "v_guthrie-castle", "v_ingliston", "v_normandy"]
TW, TH, GP = 19.5, 13.6, 2.2
rows = [grid[0:4], grid[4:8], grid[8:11]]
for r, row in enumerate(rows):
    tot = len(row) * TW + (len(row) - 1) * GP
    for c, n in enumerate(row):
        box(e[n], cx - tot / 2 + c * (TW + GP), 46.5 + r * (TH + GP), TW, TH)
divider(e["e10"], cx, 98, 25)
box(e["e19"], cx - 33, 104.5, 60); fs(e["e19"], 6.8, "letter-spacing:.2em")
box(e["e20"], cx - 33, 109, 60); fs(e["e20"], 14, "font-weight:700;color:#7A0F22;line-height:1.22")
box(e["e21"], cx - 33, 123.5, 60); fs(e["e21"], 9.5)
box(e["e22"], cx - 33, 128.5, 60); fs(e["e22"], 13.5)
box(e["e18"], 36, 162, 22, 22)                       # Apna logo
fe = e["nn36q803"]; box(fe, -4, 160, 38, 51)           # gold feather bottom-left

# rose mound continuing the fold bouquet to the bottom edge (p6 right edge = fold at x=100)
mound = {"kind": "img", "src": "a/roses-mound.png", "fit": None, "pos": None, "label": "Rose bouquet base"}
m6 = dict(mound, id="mound6"); box(m6, 100 - 48.5, 113, 97, 103.5)
m1 = dict(mound, id="mound1"); box(m1, -48.5, 113, 97, 103.5)


# ---------------- page 1 (cover, 100 wide + 3 bleed)
e = E("p1")
cov = e["e24"]; box(cov, 0, 0, 103, 154.5); cov["fit"] = "cover"; cov["pos"] = "50% 0%"
fade = {"id": "covfade", "kind": "svg", "img": None, "label": "Cover fade",
        "vb": [0, 0, 103, 22],
        "svg": '<g><defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EAD6" stop-opacity="0"></stop>'
               '<stop offset="1" stop-color="#F6EAD6" stop-opacity="1"></stop></linearGradient></defs>'
               '<rect x="0" y="0" width="103" height="22" fill="url(#cf)"></rect></g>'}
box(fade, 0, 134, 103, 22)
i = [k for k, x in enumerate(P["p1"]["els"]) if x["id"] == "e26"][0]
P["p1"]["els"][i:i] = [fade]
band = [
    {"id": "cv_div", "kind": "svg", "img": None, "vb": [-27.5, -2.5, 55, 5],
     "svg": '<g transform="translate(0 0)" fill="url(#goldDk)"><path d="M-26,0 Q0,-.75 26,0 Q0,.75 -26,0Z"></path><circle cx="-26" cy="0" r=".75"></circle><circle cx="26" cy="0" r=".75"></circle><path d="M0,0 C2.2,-2.6 5.6,-3.2 8.4,-1.9 C6.2,-1.9 4.6,-1.2 3.6,0 C4.6,.4 5.6,1.2 6.2,2.2 C4,1.4 1.8,.9 0,0Z" transform="translate(1.3 0)"></path><path d="M0,0 C2.2,-2.6 5.6,-3.2 8.4,-1.9 C6.2,-1.9 4.6,-1.2 3.6,0 C4.6,.4 5.6,1.2 6.2,2.2 C4,1.4 1.8,.9 0,0Z" transform="translate(-1.3 0) scale(-1 1)"></path><path d="M0,-2.4 L1.1,0 L0,2.4 L-1.1,0Z"></path></g>'},
    {"id": "cv_t1", "kind": "text", "tag": "div", "cls": "box script", "style": "font-size:22pt", "html": "Wedding &amp; Event Caterers"},
    {"id": "cv_t2", "kind": "text", "tag": "div", "cls": "box caps", "style": "font-size:7pt;letter-spacing:.16em;line-height:1.7",
     "html": "Weddings · Mehndi · Engagements<br>Corporate &amp; Private Events"},
    {"id": "cv_t3", "kind": "text", "tag": "div", "cls": "box body", "style": "font-size:10.5pt;font-weight:700;color:#7A0F22",
     "html": "07818 478036 · apnacatering.co.uk"},
]
box(band[0], 22.5, 166, 55, 5); box(band[1], 5, 172, 90, 10); box(band[2], 5, 185, 90, 9); box(band[3], 5, 199, 90, 5)
P["p1"]["els"].extend(band)

for pid, eid in (("p6", "e25"), ("p1", "e26")):
    E(pid)[eid]["src"] = "a/roses-fold-fade.webp"

# ---------------- page 2 (100 wide, trim x 3..103)
e = E("p2"); cx = 3 + 50
box(e["e49"], 3, 15, 100); fs(e["e49"], 7, "letter-spacing:.26em")
box(e["e50"], 3, 19.5, 100); fs(e["e50"], 38)
divider(e["e32"], cx, 38, 22)
box(e["e51"], 13, 48, 80); fs(e["e51"], 13.2, "font-style:italic;font-weight:600;line-height:1.5;color:#3E1418")
box(e["e52"], 3, 149, 100); fs(e["e52"], 21)
box(e["e33"], -20, 152, 90, 77.6)

# ---------------- pages 3-4
e = E("p34")
box(e["e42"], 52, 13.5, 94, 11); box(e["e53"], 54, 16.4, 90, 4); fs(e["e53"], 8.6)
fs(e["e54"], 22); fs(e["e55"], 22)
box(e["e54"], 49, 90, 51); box(e["e55"], 98, 90, 51)
fs(e["e56"], 28)

json.dump(S, open(sys.argv[2], "w"))
print("ok")
