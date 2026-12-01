"""Builds the Apna Catering site (Version 2, "Candlelit Durbar") into static HTML pages in durbar/.

Run: python3 build.py
"""
import base64
import io
from PIL import Image
from grade import grade
import os
import re
import shutil
import sys

# Web3Forms access key: each enquiry is emailed to the client and kept on record. Empty = WhatsApp/email only.
FORM_KEY = ""
THEME = "b"  # the approved design (Version 2, Candlelit Durbar). Version 1 was retired.
# The polished finish is now the main site. "python3 build.py classic" builds the earlier finish into classic/ for reference.
POLISH = not (len(sys.argv) > 1 and sys.argv[1] == "classic")
OUT = "durbar" if POLISH else "classic"

PAGES = [("index.html", "Home"), ("about.html", "About"), ("services.html", "Weddings & Events"),
         ("menus.html", "Menus"), ("contact.html", "Contact")]
FONTS = ("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400"
         + ("&family=Playfair+Display:ital,wght@0,400;0,500;1,400" if THEME == "b" else "")
         + "&family=Manrope:wght@400;500;600&display=swap")
if THEME == "b":
    PAGES.insert(4, ("menu-builder.html", "Create your menu"))
    PAGES.insert(5, ("gallery.html", "Gallery"))


# Direction B swaps a few daylight photos for candlelit ones
NIGHT = {"p-banquet": "gw-buffet", "p-henna": "gw-sikh", "b-mandap": "gw-mandap"}  # the Home hero and Contact header stay in daylight (client feedback)


ORN = ('<svg class="orn" viewBox="0 0 160 44" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5">'
       '<path d="M6 28H54M106 28H154"/><path d="M2 28l4-3 4 3-4 3zM150 28l4-3 4 3-4 3z" fill="currentColor"/>'
       '<path d="M80 3c4 6 13 8 13 18v19H67V21c0-10 9-12 13-18z"/><path d="M80 11c3 4 8 6 8 12v13H72V23c0-6 5-8 8-12z"/>'
       '<path d="M60 40h40"/></g><circle cx="80" cy="26" r="2.2" fill="currentColor"/></svg>')


NOT_PHOTOS = ("brocade", "paper", "logo", "favicon", "petals")


def is_photo(path):
    """Photos get the house grade; cut-outs (img/cut, img/hd), textures and the logo do not."""
    return bool(re.fullmatch(r"img/[a-z0-9-]+\.webp", path)) and not os.path.basename(path).startswith(NOT_PHOTOS)


_LQIP = {}


def lqip(name):
    """A 24px graded version as a data URI: it shows, softly blurred, while the real photo loads."""
    if name not in _LQIP:
        im = grade(Image.open(f"img/{name}.webp"))
        im.thumbnail((24, 24))
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=40)
        _LQIP[name] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
    return _LQIP[name]


def img(name, sizes="100vw", alt="", lazy=True, extra=""):
    """An <img> with whatever responsive widths exist for this image."""
    name = NIGHT.get(name, name)
    ph = f' style="background-image:url({lqip(name)})"' if is_photo(f"img/{name}.webp") else ""
    extra = ph + extra
    cands = [(f"img/{name}.webp", 1200)] + [(f"img/{name}-{w}.webp", w) for w in (2400, 2720, 3840)
                                            if os.path.exists(f"img/{name}-{w}.webp")]
    srcset = ", ".join(f"{p} {w}w" for p, w in cands)
    return (f'<img src="img/{name}.webp" srcset="{srcset}" sizes="{sizes}" alt="{alt}"'
            f'{" loading=\"lazy\"" if lazy else " fetchpriority=\"high\""}{extra}>')


def arch(name, alt="", sizes="(max-width: 900px) 90vw, 40vw", wipe=True, cls="", d=0):
    attrs = f' data-wipe style="--d:{d}s"' if wipe else ""
    return f'<div class="arch {cls}"{attrs}>{img(name, sizes, alt)}</div>'


def rose(pos):
    if THEME == "b":
        return ""
    src = {"tr": "rose-tr", "tl": "rose-tl", "bl": "rose-bl", "br": "rose-br"}[pos]
    return f'<img class="rose {pos}" src="img/{src}.webp" alt="" aria-hidden="true">'


def head(title, desc, preload=""):
    return f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{"#4e0c1a" if THEME == "b" else "#faf5ec"}">
<link rel="icon" type="image/png" href="img/favicon.png">
<link rel="apple-touch-icon" href="img/logo-256.png">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="img/b-hall-2400.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{FONTS}" rel="stylesheet">
{preload}
<link rel="stylesheet" href="site.css">{'<link rel="stylesheet" href="durbar.css">' if THEME == "b" else ""}<link rel="stylesheet" href="loader.css">{'<link rel="stylesheet" href="polish.css">' if POLISH else ""}
<script type="application/ld+json">
{{"@context":"https://schema.org","@type":"FoodEstablishment","name":"Apna Catering","servesCuisine":["Indian","Punjabi"],"foundingDate":"1995","telephone":["+447818478036","+447828218002"],"email":"hello@apnacatering.co.uk","areaServed":"Scotland","address":{{"@type":"PostalAddress","streetAddress":"4 Glebe Street","addressLocality":"East Kilbride, Glasgow","addressRegion":"Scotland","postalCode":"G74 4LY","addressCountry":"GB"}},"url":"https://apnacatering.co.uk"}}
</script>
</head>
'''


def nav(active):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == active else ""}>{l}</a>' for h, l in PAGES[1:])
    drawer = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == active else ""}>{l}</a>' for h, l in PAGES)
    return f'''<header class="nav">
  <a href="index.html" class="brand" aria-label="Apna Catering, home"><img src="img/logo-256.png" srcset="img/logo-256.png 1x, img/logo-512.png 2x, img/logo-mark.png 3x" alt="" width="52" height="52"><span>Apna<small>Catering · Est. 1995</small></span></a>
  <nav class="nav-links" aria-label="Main">{links}</nav>
  <button type="button" class="snd" aria-pressed="false" aria-label="Turn music on"><span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
  <a href="contact.html" class="btn">Get a quote</a>
  <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</header>
<nav class="drawer" aria-label="Mobile">{drawer}<a href="contact.html" class="btn">Get a quote <i>→</i></a></nav>
'''


def footer():
    return f'''<footer class="foot">{ORN}
  <div class="wrap foot-grid">
    <div>
      <img src="img/logo-256.png" srcset="img/logo-256.png 1x, img/logo-512.png 2x, img/logo-mark.png 3x" alt="Apna Catering" width="96" height="96">
      <p class="foot-tag">It’s your day.<br><em>Make it memorable with us.</em></p>
    </div>
    <div><h5>Explore</h5><a href="about.html">Our story</a><a href="services.html">Weddings &amp; events</a><a href="menus.html">Menus</a><a href="contact.html">Get a quote</a></div>
    <div><h5>Talk to us</h5><a href="tel:+447818478036">07818 478036</a><a href="tel:+447828218002">07828 218002</a><a href="mailto:hello@apnacatering.co.uk">hello@apnacatering.co.uk</a><a href="https://maps.google.com/?q=4+Glebe+Street,+East+Kilbride,+G74+4LY" target="_blank" rel="noopener">4 Glebe Street, East Kilbride,<br>Glasgow G74 4LY</a><a href="https://wa.me/447818478036" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.instagram.com/desiglasgowcaterer/" target="_blank" rel="noopener">Instagram</a></div>
  </div>
  <div class="wrap foot-base"><span>© <span id="yr">2026</span> Apna Catering, Glasgow</span><span>Indian wedding &amp; event caterers since 1995</span></div>
</footer>
<nav class="mbar" aria-label="Quick contact"><a href="tel:+447818478036">Call</a><a href="https://wa.me/447818478036" target="_blank" rel="noopener">WhatsApp</a><a href="contact.html" class="go">Quote</a></nav>
{"" if THEME == "b" else '<a class="picks" href="contact.html"><b>0</b>Dishes picked · enquire</a>'}
'''




def page(active, title, desc, body, preload=""):
    return (head(title, desc, preload) + f'<body{" class=\"polish\"" if POLISH else ""}>\n<script src="jharokha.js"></script><script src="loader.js"></script><script src="music.js"></script>\n{nav(active)}<main>\n{body}\n</main>\n{footer()}{B_SPINE if THEME == "b" else ""}'
            '<script src="site.js" defer></script>' + ('<script src="durbar.js" defer></script>' if THEME == "b" else '') + ('<script src="polish.js" defer></script>' if POLISH else '') + '\n</body>\n</html>\n')


def cta(title="Let’s plan <em>your celebration.</em>", text="Tell us your date, guests and traditions. We reply within one working day and invite you to a tasting.", rose_pos="bl"):
    return f'''<section class="sec cta sand">
  {rose(rose_pos)}
  <div class="wrap center">
    <p class="eyebrow" data-fade>It’s your day</p>
    <h2 class="h2" data-fade>{title}</h2>
    <p class="lede" data-fade>{text}</p>
    <div class="ctas" data-fade><a href="contact.html" class="btn">Check your date <i>→</i></a><a href="https://wa.me/447818478036" class="btn line" target="_blank" rel="noopener">WhatsApp us</a></div>
  </div>
</section>'''


def phero(crumb, title, lede, image, alt):
    return f'''<section class="phero">
  <div class="hero-media">{img(image, "100vw", alt, lazy=False)}</div>
  <div class="wrap">
    <p class="crumbs" data-fade><a href="index.html">Home</a> &nbsp;/&nbsp; {crumb}</p>
    <h1 class="display" data-fade style="--d:.1s">{title}</h1>
    <p class="lede" data-fade style="--d:.25s">{lede}</p>
  </div>
</section>'''


# ---------------------------------------------------------------- content
EVENTS = [
    ("p-henna", "Sikh weddings", "Anand Karaj", "From the Milni tea at the Gurdwara doors and a vegetarian langar-style breakfast to the full Punjabi reception that night.", "Plan your Anand Karaj", "Sikh wedding"),
    ("s-bride", "Hindu weddings", "Saat Phere", "Haldi brunch, sangeet chaat stalls and a pure vegetarian, satvik or Jain wedding feast, planned with your family day by day.", "Plan your Hindu wedding", "Hindu wedding"),
    ("px-chaat", "Mehndi &amp; Sangeet", "Live stations", "Chaat counters, a live tandoor and late-night chai that keep the dance floor full until the last song.", "Plan your mehndi", "Mehndi / Sangeet"),
    ("p-banquet", "Receptions", "The grand evening", "Silver buffets or plated service for up to a thousand guests, with fine china, crystal and our own waiting team.", "Plan your reception", "Sikh wedding"),
    ("p-toast", "Celebrations", "Every milestone", "Rokas, birthdays, anniversaries and office Diwali and Vaisakhi parties, from the same family kitchen.", "Plan your event", "Private party"),
]

MENU = [  # highlights from the client's menu list, one spread per course
    ("starters", "Chaat &amp; appetizers", "Served on arrival and at the chaat stall", "s-panipuri", [
        ("Pani Puri / Gol Gappe", "Crisp puri, spiced potato, tamarind and mint water", ""),
        ("Aloo Papdi Chaat", "Yoghurt, imli chutney, mint and pomegranate", ""),
        ("Raj Kachori Chaat", "A giant crisp kachori, filled and dressed at the stall", ""),
        ("Samosa Chaat", "Crushed samosa, chana masala, yoghurt and sev", "")]),
    ("tandoor", "Starters &amp; canapés", "From the tandoor and the grill", "px-tandoori", [
        ("Malai Chicken Tikka", "Cream, cheese and cardamom, gently charred", ""),
        ("Lamb Seekh Kebab", "Minced lamb, ginger, green chilli and coriander", ""),
        ("Amritsari Fish Masala", "Gram-flour batter, ajwain and lemon", ""),
        ("Paneer Tikka", "Charred peppers, onion and chaat masala", "")]),
    ("mains", "Main course", "The heart of the wedding feast", "s-butter-chicken", [
        ("Lamb Rogan Josh", "Slow-cooked Kashmiri lamb with fennel and cardamom", ""),
        ("Chicken Tikka Makhanwala", "Charred tikka in a silky tomato and butter sauce", ""),
        ("Dal Makhani", "Black lentils simmered overnight with cream", ""),
        ("Sarson ka Saag", "Mustard greens with white butter and makki roti", "")]),
    ("rice", "Biryani, pulao &amp; breads", "Made fresh on the day", "p-biryanibowl", [
        ("Lamb Biryani", "Layered with saffron, fried onions and mint", ""),
        ("Jeera Onion Pulao", "Basmati with cumin and golden onions", ""),
        ("Garlic &amp; Coriander Naan", "From the tandoor, brushed with butter", ""),
        ("Bhatura", "Puffed and golden, for the chole", "")]),
    ("desserts", "Desserts &amp; mithai", "For the last dance and the doli", "px-jamun", [
        ("Rasmalai", "Soft paneer discs in saffron milk", ""),
        ("Gulab Jamun with Ice Cream", "Warm, in rose and cardamom syrup", ""),
        ("Fresh Jalebi", "Made live and served hot", ""),
        ("Kulfi Selection", "Mango, malai and pistachio", "")]),
    ("drinks", "Drinks &amp; the juice bar", "Lassi, fresh juices and more", "s-mango-shots", [
        ("Mango Lassi", "Also strawberry or original", ""),
        ("Fresh Juice Bar", "Orange, watermelon, pineapple, apple and carrot", ""),
        ("Falooda", "Rose, vermicelli, basil seeds and ice cream", ""),
        ("Masala Tea &amp; Coffee", "After dinner, with mint chocolates", "")]),
    ("bar", "The bar", "Beers, spirits, wine and champagne", "p-cocktails", [
        ("Kingfisher &amp; Cobra", "And a full range of beers and cider", ""),
        ("Single Malts", "Glenmorangie, Laphroaig, Isle of Jura and more", ""),
        ("Wine", "Red, white and rosé", ""),
        ("Champagne", "Dehu Brut Tradition or Moët &amp; Chandon", "")]),
]


def menu_board(cats=MENU, heading=True):
    if THEME == "b":
        return booklet(cats)
    photos = "".join(f'<img src="img/{c[3]}-2400.webp" alt="" data-for="{c[0]}"{" class=\"on\"" if i == 0 else " loading=\"lazy\""}>' for i, c in enumerate(cats))
    blocks = ""
    for key, name, sub, _, dishes in cats:
        rows = "".join(f'''
        <div class="dish"{f' data-diet="{DIET.get(d, "veg")}"' if THEME == "b" else ""}><h4>{d}</h4><span class="tags">{diet_tag(d) if THEME == "b" else t}</span><p>{p}</p><button class="add" data-dish="{d}" aria-pressed="false">+ Add</button></div>''' for d, p, t in dishes)
        blocks += f'''
      <div class="cat" data-cat="{key}" data-title="{name.replace('&amp;', '&')}">
        <div class="cat-head"><h3>{name}</h3><span>{sub}</span></div>{rows}
      </div>'''
    head_html = '''
    <div class="center" style="margin-bottom:70px">
      <p class="eyebrow" data-fade>Our menu</p>
      <h2 class="h2" data-fade>Dishes families <em>ask for again.</em></h2>
      <p class="lede" data-fade>Tap “Add” on anything you love and we’ll build your quote around it.</p>
    </div>''' if heading else ""
    if THEME == "b":
        head_html += "\n    " + FILTERS
    return f'''<section class="sec" id="menu">
  <div class="wrap">{head_html}
    <div class="board">
      <div class="board-side"><div class="arch framed board-photo">{photos}</div><p class="board-cap">{cats[0][1].replace('&amp;', '&')}</p></div>
      <div>{blocks}
        <p class="board-note">Every menu is built around your family. Dishes can be swapped, and all can be made vegetarian, satvik, Jain or nut-free on request.</p>
      </div>
    </div>
  </div>
</section>'''


def stage():
    n = len(EVENTS)
    bgs = "".join(f'<div class="st-bg" style="--z:{i + 1}">{img(e[0], "100vw", "")}</div>' for i, e in enumerate(EVENTS))
    cards = "".join(f'''
        <article class="st-card" style="--z:{i + 1}">
          <div class="arch">{img(e[0], "440px", "")}</div>
          <p class="st-no">0{i + 1} — {e[2]}</p>
          <h3>{e[1]}</h3>
          <p>{e[3]}</p>
          <a href="contact.html" class="link" data-occasion="{e[5]}">{e[4]} <span>→</span></a>
        </article>''' for i, e in enumerate(EVENTS))
    dots = "<i></i>" * n
    return f'''<section data-preload class="stage" style="--n:{n}" aria-label="Weddings and events we cater">
  <div class="stage-in">
    {bgs}
    <div class="st-head"><p class="eyebrow">What we cater</p><h2 class="h2">Every ceremony, <em>its own feast.</em></h2></div>
    <div class="st-panel">{cards}
    </div>
    <div class="st-dots" aria-hidden="true">{dots}</div>
  </div>
</section>'''


GLASS = '''<section class="glass" aria-label="Indoor and outdoor catering">
  <img class="glass-img on" data-kind="indoor" src="img/p-banquet-2400.webp" alt="A banquet hall dressed with linen, crystal and flowers">
  <img class="glass-img" data-kind="outdoor" src="img/b-mandap-2400.webp" alt="An outdoor wedding mandap with flowers" loading="lazy">
  <canvas aria-hidden="true"></canvas>
  <div class="glass-copy">
    <p class="eyebrow c">Indoors &amp; outdoors</p>
    <h2 class="h2" data-kind-text="indoor">Step <em>inside.</em></h2>
    <h2 class="h2" data-kind-text="outdoor" hidden>Under <em>open skies.</em></h2>
    <p class="lede" data-kind-text="indoor">Banquet halls, hotels and Gurdwara halls across Scotland, dressed and served by our own team.</p>
    <p class="lede" data-kind-text="outdoor" hidden>Marquees, gardens and country houses, with field kitchens, live grills and full service under canvas.</p>
    <div class="glass-toggle" role="tablist" aria-label="Venue"><button role="tab" aria-selected="true" data-kind="indoor">Indoors</button><button role="tab" aria-selected="false" data-kind="outdoor">Outdoors</button></div>
  </div>
  <p class="glass-hint">✦ Brush the petals aside to look inside</p>
  <i class="glass-cursor" aria-hidden="true"></i>
</section>'''

STEPS = [("team-waiter", "Tell us your date", "Share your date, venue, guest numbers and traditions. We reply within one working day."),
         ("team-chef", "Taste your menu", "Join our chefs for a tasting and try every dish before you decide."),
         ("team-pass", "Meet your manager", "One event manager plans every ceremony with you, from the roka to the reception."),
         ("team-wok", "We serve the day", "Our own chefs and waiting team cook, serve and clear, so your family can celebrate.")]


def process(head_title="Four steps to <em>a perfect day.</em>", paper=True, photos=True, board=False):
    if not photos:
        # About: a horizontal progress timeline; the step in view glows, its description is revealed on hover
        steps = "".join(
            f'<li class="ptl-step" style="--i:{i}" tabindex="0"><span class="ptl-num">0{i + 1}<i class="ptl-ring" aria-hidden="true"></i></span>'
            f'<div class="ptl-body"><h3>{s[1]}</h3><p>{s[2]}</p></div></li>'
            for i, s in enumerate(STEPS))
        return f'''<section class="sec ptl-sec">
  <div class="wrap center">
    <p class="eyebrow" data-fade>How it works</p>
    <h2 class="h2" data-fade>{head_title}</h2>
    <ol class="ptl" data-ptl>{steps}</ol>
  </div>
</section>'''
    if board:
        # one screen, like a pin board: four square notes scattered under a lamp, the story on the right
        place = [(0, 6, -7), (27, 36, 5), (53, 8, -3), (77, 40, 6)]   # left %, top %, tilt
        cards = "".join(
            f'<article class="pin-card note" style="--r:{r};left:{x}%;top:{y}%" tabindex="0"><i class="pin" aria-hidden="true"></i>'
            f'<p>{s[2]}</p><h3>{s[1]}</h3><span class="pin-no" aria-hidden="true">[ {i + 1} ]</span></article>'
            for i, (s, (x, y, r)) in enumerate(zip(STEPS, place)))
        return f'''<section class="sec sboard" aria-label="How it works" data-lamp>
  <div class="lamp" aria-hidden="true"><i class="cone"></i><i class="fixture"></i><i class="bulb"></i></div><i class="pool" aria-hidden="true"></i>
  <span class="sb-ghost" aria-hidden="true">Four steps<br>to a perfect<br>day</span>
  <div class="wrap sb-grid">
    <div class="sb-board" data-pins>{cards}</div>
    <div class="sb-copy">
      <p class="sb-marks" aria-hidden="true">× × ×</p>
      <p class="eyebrow">How it works</p>
      <h2 class="h2">{head_title}</h2>
      <p class="sb-lede">From the first call to the last plate, one family team plans, tastes, cooks and serves with you.</p>
      <p class="sb-foot">Tell us your date and we reply within <em>one working day</em>, with a free tasting for your family.</p>
      <a class="link" href="contact.html">Check your date <span>→</span></a>
    </div>
  </div>
</section>'''
    pic = lambda s: f'<div class="arch framed">{img(s[0], "(max-width: 900px) 45vw, 22vw", "")}</div>' if photos else ""
    items = "".join(f'''
      <li class="step" data-fade style="--d:{i * .12:.2f}s">{pic(s)}<b>0{i + 1}</b><h3>{s[1]}</h3><p>{s[2]}</p></li>''' for i, s in enumerate(STEPS))
    return f'''<section class="sec{" paper" if paper else ""}">{ORN if paper else ""}
  <div class="wrap center">
    <p class="eyebrow" data-fade>How it works</p>
    <h2 class="h2" data-fade>{head_title}</h2>
    <ol class="steps{"" if photos else " text"}"><svg viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="{"M60,40 C220,40 260,110 375,110 S530,40 625,40 S780,110 940,110" if photos else "M125,60 L875,60"}"/></svg>{items}
    </ol>
  </div>
</section>'''


QUOTES = [("Everyone we’ve talked to has raved about the food! Compliments also to your staff. They were all very kind and helpful.", "Varinderjeet &amp; Dilvar · Wedding"),
          ("Thank you for such a marvellous catering job. Our celebration was a huge success due to your efficiency and the care you took with the presentation.", "Archana &amp; Sanjeev · Wedding celebration"),
          ("Really enjoyed our food. It was delicious and the staff were all friendly. Recommend it!", "Sandeep Shergill · Private event")]


def quotes():
    slides = "".join(f'<div class="quote-slide{" on" if i == 0 else ""}"><blockquote>“{q}”</blockquote><cite>{c}</cite></div>' for i, (q, c) in enumerate(QUOTES))
    dots = "".join(f'<button aria-label="Review {i + 1}"></button>' for i in range(len(QUOTES)))
    return f'''<section class="sec paper">{ORN}
  <div class="wrap"><div class="quote" data-fade><p class="eyebrow c">Kind words</p>{slides}<div class="quote-dots">{dots}</div></div></div>
</section>'''


# ---------------------------------------------------------------- Direction B only: tools and scroll stages
DIET = {  # what each menu dish is, for the labels (Jain = can be made without onion, garlic or root vegetables)
    "Pani Puri / Gol Gappe": "veg live", "Aloo Papdi Chaat": "veg", "Raj Kachori Chaat": "veg live", "Samosa Chaat": "veg",
    "Malai Chicken Tikka": "nonveg live", "Lamb Seekh Kebab": "nonveg live", "Amritsari Fish Masala": "nonveg", "Paneer Tikka": "veg jain live",
    "Lamb Rogan Josh": "nonveg", "Chicken Tikka Makhanwala": "nonveg", "Dal Makhani": "veg jain", "Sarson ka Saag": "veg",
    "Lamb Biryani": "nonveg", "Jeera Onion Pulao": "veg", "Garlic &amp; Coriander Naan": "veg", "Bhatura": "veg jain",
    "Rasmalai": "veg jain", "Gulab Jamun with Ice Cream": "veg jain", "Fresh Jalebi": "veg jain live", "Kulfi Selection": "veg jain",
    "Mango Lassi": "veg", "Fresh Juice Bar": "veg live", "Falooda": "veg", "Masala Tea &amp; Coffee": "veg",
    "Kingfisher &amp; Cobra": "bar", "Single Malts": "bar", "Wine": "bar", "Champagne": "bar",
}


def diet_tag(d):
    s = DIET.get(d, "veg").split()
    if "bar" in s:
        return "Bar"
    t = "Non-veg" if "nonveg" in s else "Veg"
    if "jain" in s:
        t += " · Jain option"
    if "live" in s:
        t += " · Live"
    return t


FILTERS = '''<div class="mfilter" role="group" aria-label="Filter dishes">
      <button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="veg">Veg</button><button aria-pressed="false" data-f="nonveg">Non-veg</button><button aria-pressed="false" data-f="live">Live</button>
    </div>'''


def hero_b():
    return f'''<section class="hx light" aria-label="Welcome">
  <div class="hx-pin">
    <div class="hx-media">{img("b-hall", "100vw", "", lazy=False)}</div>
    <div class="hx-copy">
      <p class="eyebrow c">Wedding caterers · Glasgow since 1995</p>
      <h1 class="display">The wedding feast,<br><em>beautifully served.</em></h1>
      <p class="lede">Since 1995, Glasgow families have trusted one kitchen with their biggest day. Anand Karaj and Hindu weddings, Nikah and Walima, cooked fresh for a hundred guests or a thousand.</p>
      <div class="ctas"><a href="contact.html" class="btn">Check your date <i>→</i></a><a href="#planner" class="btn line">Plan your feast</a></div>
    </div>
    <p class="hx-side hx-l" aria-hidden="true">Step into</p><p class="hx-side hx-r" aria-hidden="true"><em>the feast</em></p>
  </div>
</section>'''


CEREMONIES = [("roka", "Roka &amp; Chunni"), ("mehndi", "Mehndi &amp; Sangeet"), ("haldi", "Haldi / Jaggo"),
              ("wedding", "Anand Karaj / Pheras"), ("reception", "Reception")]
EXTRAS = [("chaat", "Live chaat counter"), ("tandoor", "Live tandoor &amp; grill"), ("dessert", "Dessert &amp; mithai bar"), ("bar", "Mocktail bar")]


def planner():
    cer = "".join(f'<label><input type="checkbox" name="cer" value="{k}"{" checked" if k in ("mehndi", "wedding", "reception") else ""}><span>{n}</span></label>' for k, n in CEREMONIES)
    ext = "".join(f'<label><input type="checkbox" name="ext" value="{k}"{" checked" if k == "chaat" else ""}><span>{n}</span></label>' for k, n in EXTRAS)
    return f'''<section class="sec planner" id="planner">
  <div class="wrap">
    <div class="center"><p class="eyebrow" data-fade>Feast planner</p><h2 class="h2" data-fade>Plan your feast <em>in a minute.</em></h2><p class="lede" data-fade>Choose your ceremonies, guests and food. Your plan builds itself as you go.</p></div>
    <form class="pl" onsubmit="return false" data-fade>
      <div class="pl-controls">
        <fieldset><legend>Your ceremonies</legend><div class="chips">{cer}</div></fieldset>
        <fieldset><legend>Guests <output class="pl-guests">300</output></legend><input class="pl-range" type="range" name="guests" min="50" max="1000" step="25" value="300" aria-label="Number of guests"><div class="pl-scale"><span>50</span><span>500</span><span>1,000</span></div></fieldset>
        <fieldset><legend>The food</legend><div class="chips"><label><input type="radio" name="diet" value="veg"><span>Vegetarian</span></label><label><input type="radio" name="diet" value="jain"><span>Jain</span></label><label><input type="radio" name="diet" value="nonveg" checked><span>Veg &amp; non-veg</span></label></div></fieldset>
        <fieldset><legend>Service</legend><div class="chips"><label><input type="radio" name="style" value="buffet" checked><span>Buffet</span></label><label><input type="radio" name="style" value="plated"><span>Plated</span></label></div></fieldset>
        <fieldset><legend>Live stations &amp; extras</legend><div class="chips">{ext}</div></fieldset>
      </div>
      <div class="pl-out" aria-live="polite">
        <p class="eyebrow">Your feast</p>
        <ol class="pl-events"></ol>
        <div class="pl-team"><div><b class="pl-staff">0</b><span>Waiting staff</span></div><div><b class="pl-chefs">0</b><span>Chefs</span></div><div><b class="pl-count">0</b><span>Plates served</span></div></div>
        <p class="pl-note">Send us your plan and we’ll come back with a personal quote and invite you to a free tasting.</p>
        <div class="ctas"><button type="button" class="btn pl-send">Send this plan <i>→</i></button><a href="contact.html" class="btn line">Full enquiry</a></div>
      </div>
    </form>
  </div>
</section>'''


THALI_DISHES = [  # id = cut-out file, name, where it is served, diet
    ("butter-chicken", "Butter Chicken", "bowl", "nonveg"), ("karahi", "Chicken Tikka Masala", "bowl", "nonveg"),
    ("palak-paneer", "Palak Paneer", "bowl", "veg jain"), ("paneer-masala", "Paneer Makhani", "bowl", "veg jain"),
    ("dal-makhani", "Malai Kofta", "bowl", "veg"), ("chaat", "Dahi Puri Chaat", "bowl", "veg"), ("gajar-halwa", "Gajar Halwa", "bowl", "veg"),
    ("p-biryani-mound", "Chicken Biryani", "rice", "nonveg"), ("p-lamb-biryani", "Lamb Biryani", "rice", "nonveg"), ("p-jeera-rice", "Jeera Rice", "rice", "veg jain"),
    ("p-naan", "Butter Naan", "bread", "veg jain"),
    ("p-samosa", "Punjabi Samosa", "starter", "veg"), ("p-paneer-tikka", "Paneer Tikka", "starter", "veg jain"), ("p-pani-puri", "Pani Puri", "starter", "veg"),
    ("p-chicken-tikka", "Malai Chicken Tikka", "starter", "nonveg"), ("p-tandoori", "Tandoori Chicken", "starter", "nonveg"),
    ("p-gulab-jamun", "Gulab Jamun", "sweet", "veg jain"),
]
THALI_GROUPS = [("bowl", "Curries, dal &amp; halwa", "served in the katoris"), ("rice", "Rice &amp; biryani", ""), ("bread", "Breads", ""), ("starter", "Starters", ""), ("sweet", "Sweets", "")]


def countdown():
    return '''<section class="sec cd sand" id="countdown">
  <div class="wrap center">
    <p class="eyebrow" data-fade>Your countdown</p>
    <h2 class="h2" data-fade>When is <em>the big day?</em></h2>
    <label class="cd-pick" data-fade><span>Wedding date</span><input type="date" class="cd-date" aria-label="Wedding date"></label>
    <div class="cd-clock" aria-live="polite" hidden><div><b class="cd-d">0</b><span>Days</span></div><div><b class="cd-h">0</b><span>Hours</span></div><div><b class="cd-m">0</b><span>Minutes</span></div><div><b class="cd-s">0</b><span>Seconds</span></div></div>
    <ol class="cd-steps" hidden></ol>
    <p class="cd-note" hidden></p>
    <div class="ctas" data-fade style="margin-top:34px"><a href="contact.html" class="btn">Check your date <i>→</i></a><a href="https://wa.me/447818478036" class="btn line" target="_blank" rel="noopener">WhatsApp us</a></div>
  </div>
</section>'''


def booklet(cats=MENU):
    """A 3D menu booklet: a cover, one spread per course (photo left, dishes right), a back cover."""
    import json
    roman = ["i.", "ii.", "iii.", "iv.", "v.", "vi.", "vii.", "viii."]
    pages = ['<div class="pg cover"><div class="cv-frame"><img class="cv-logo" src="img/logo-256.png" srcset="img/logo-256.png 1x, img/logo-512.png 2x, img/logo-mark.png 3x" alt="" width="120" height="120">'
             '<p class="cv-kicker">Apna Catering · Est. 1995</p><h3>The Wedding<br><em>Menu</em></h3>'
             '<p class="cv-sub">Glasgow · Chaat to the bar</p><span class="cv-hint">Tap to open</span></div></div>']
    for i, (key, name, sub, photo, dishes) in enumerate(cats):
        pages.append(f'<div class="pg photo"><div class="pg-arch"><img src="img/{photo}.webp" alt="" loading="lazy"></div>'
                     f'<p class="pg-no">{roman[i]}</p><h3>{name}</h3><p class="pg-sub">{sub}</p><span class="pg-num">{2 * i + 1}</span></div>')
        rows = "".join(f'<li class="bdish" data-diet="{DIET.get(d, "veg")}"><div><h4>{d}</h4><p>{p}</p></div>'
                       f'<span class="tags">{diet_tag(d)}</span></li>'
                       for d, p, t in dishes)
        pages.append(f'<div class="pg list"><p class="pg-kicker">{name}</p><ul>{rows}</ul><span class="pg-num">{2 * i + 2}</span></div>')
    pages.append('<div class="pg cover backc"><div class="cv-frame"><p class="cv-kicker">Reserve your date</p><h3>Taste it <em>first.</em></h3>'
                 '<p class="cv-sub">Every menu can be changed dish by dish, and made vegetarian, satvik, Jain or nut-free.</p>'
                 '<a href="menu-builder.html" class="bk-btn">Create your menu →</a><a href="contact.html" class="bk-btn line">Book a tasting</a><p class="cv-sub">Over 300 dishes · 07818 478036</p></div></div>')
    n = len(pages) // 2
    leaves = "".join(f'<div class="leaf" style="z-index:{n - k}"><div class="page front">{pages[2 * k]}</div>'
                     f'<div class="page back">{pages[2 * k + 1]}</div></div>' for k in range(n))
    labels = json.dumps(["Cover"] + [c[1].replace("&amp;", "&") for c in cats] + ["Back cover"]).replace('"', "&quot;")
    return f'''<section class="sec bk-sec" id="menu">
  <div class="wrap">
    <div class="center"><p class="eyebrow" data-fade>Our menu</p><h2 class="h2" data-fade>Turn the pages of <em>our wedding menu.</em></h2></div>
    <div class="bk-wrap"><div class="book" tabindex="0" role="group" aria-label="Wedding menu booklet. Use the arrow keys to turn the pages." data-state="closed" data-labels="{labels}">{leaves}</div></div>
    <div class="bk-nav"><button type="button" class="bk-prev" aria-label="Previous page" disabled>←</button><span class="bk-at sr" aria-live="polite">Cover</span><button type="button" class="bk-next" aria-label="Next page">→</button></div>
  </div>
</section>'''


B_SPINE = '<div class="spine" aria-hidden="true"><i class="spine-fill"></i><i class="spine-flame"></i></div><div class="diya" aria-hidden="true"></div>'


HALL = [  # photo, caption, small line. Stock and shared photos for now; swap for the client's own event photos.
    ("s-panipuri", "Gol gappe counter", "Live station"),
    ("s-chutneys", "House chutneys", "Made fresh"),
    ("s-butter-chicken", "Butter chicken &amp; naan", "Main course"),
    ("s-buffet-guests", "The banquet buffet", "Service"),
    ("s-dahi-puri", "Dahi puri", "Chaat"),
    ("s-mango-shots", "Mango lassi shots", "Drinks"),
    ("s-saag-makki", "Sarson da saag &amp; makki di roti", "Punjabi table"),
    ("px-tandoori", "Tandoori tikka", "Live tandoor"),
    ("s-samosa-chaat", "Samosa chaat", "Chaat"),
    ("px-jamun", "Gulab jamun", "Mithai"),
    ("s-aloo-tikki", "Aloo tikki", "Street food"),
    ("p-biryanibowl", "Biryani", "Main course"),
]
HALL_END = ("w-jeep-entry", "A grand entrance", "Photo courtesy: Sumit Productions")


def full(name):
    """The largest version of a photo, for the full-screen viewer."""
    for w in ("-2400", "-2720", ""):
        if os.path.exists(f"img/{name}{w}.webp"):
            return f"img/{name}{w}.webp"


HOME_GAL = [("s-saag-makki", "Sarson da saag"), ("s-chutneys", "House chutneys"), ("s-panipuri", "Gol gappe counter"), ("s-buffet-guests", "The banquet buffet"),
            ("s-butter-chicken", "Butter chicken"), ("s-mango-shots", "Mango lassi shots"), ("px-jamun", "Gulab jamun")]


def home_gallery():
    mid = len(HOME_GAL) // 2
    cards = "".join(
        f'<a class="hg-card" href="gallery.html" style="--i:{i};--k:{i - mid};--a:{abs(i - mid)}">{img(im, "(max-width: 700px) 30vw, 240px", cap)}<span class="hg-cap">{cap}</span></a>'
        for i, (im, cap) in enumerate(HOME_GAL))
    return f'''<section class="sec paper hgal" aria-label="Gallery">{ORN}
  <div class="wrap center">
    <p class="eyebrow" data-fade>Gallery</p>
    <h2 class="h2" data-fade>A taste of <em>what we serve.</em></h2>
    <p class="lede" data-fade>Dishes and service from our wedding menus, from the chaat counter to the last gulab jamun.</p>
    <div class="ctas" data-fade><a class="btn" href="gallery.html">Walk through the gallery <i>→</i></a></div>
  </div>
  <div class="hg-row" data-hg>{cards}</div>
</section>'''


def hall():
    cards = "".join(
        f'<button type="button" class="hall-card" data-full="{full(im)}" data-name="{cap.replace("&amp;", "&")}" aria-label="Open photo: {cap}">'
        f'{img(im, "(max-width: 700px) 50vw, 380px", cap)}<span class="hall-cap">{cap}<small>{sub}</small></span></button>'
        for im, cap, sub in HALL)
    end, end_cap, credit = HALL_END
    return f'''<section class="hall" id="gallery" aria-label="Gallery" style="--n:{len(HALL)}" data-preload>
  <div class="hall-pin">
    <div class="hall-view"><div class="hall-world">
      <div class="hall-room" aria-hidden="true"><i class="wl"></i><i class="wr"></i><i class="fl"></i><i class="cl"></i></div>
      {cards}
      <button type="button" class="hall-door" data-full="img/{end}.webp" data-name="{end_cap}" aria-label="Open photo: {end_cap}">{img(end, "40vh", end_cap)}</button>
    </div></div>
    <div class="hall-head"><div class="wrap"><p class="eyebrow">Gallery</p><h2 class="h2">A taste of <em>what we serve.</em></h2><p>Dishes and service from our menus. Tap any photo to see it larger.</p></div></div>
    <p class="hall-hint" aria-hidden="true">Scroll to walk through</p>
    <div class="hall-end" aria-hidden="true">
      <div class="bg" style="background-image:url(img/{end}.webp)"></div><img class="pic" src="img/{end}.webp" alt="" loading="lazy">
      <div class="txt"><div class="wrap"><p class="eyebrow">Your celebration</p><h2 class="h2">Your day, <em>next.</em></h2>
        <div class="ctas"><a class="btn" href="contact.html">Plan your celebration <i>→</i></a></div><small class="credit">{credit}</small></div></div>
    </div>
  </div>
  <div class="hall-box" hidden role="dialog" aria-modal="true" aria-label="Photo viewer">
    <figure><img alt=""><figcaption class="hall-box-cap"></figcaption></figure>
    <button type="button" class="hall-x" aria-label="Close">✕</button><button type="button" class="hall-prev" aria-label="Previous photo">←</button><button type="button" class="hall-next" aria-label="Next photo">→</button>
  </div>
</section>
<script src="hall.js" defer></script>'''


def thali_teaser():
    return f'''<section class="sec tz" id="create">
  <div class="wrap tz-grid">
    <a class="tz-img tz-book" href="menu-builder.html" aria-label="Create your menu"><span class="tzb"><span class="tzb-pg">{img("s-butter-chicken", "(max-width: 900px) 90vw, 40vw", "")}</span><span class="tzb-pg r"><b>Main course</b><i>Lamb Rogan Josh</i><i>Chicken Tikka Masala</i><i>Dal Makhani</i><i>Palak Paneer</i><i>Garlic &amp; Coriander Naan</i></span></span></a>
    <div>
      <p class="eyebrow" data-fade>Create your menu</p>
      <h2 class="h2" data-fade>Your wedding menu, <em>course by course.</em></h2>
      <p class="lede" data-fade>From the chaat counter to the bar, over 300 dishes from our kitchen. Start from a favourite combo or pick every dish yourself, and watch your menu book write itself. Send it to us for a personal quote.</p>
      <div class="ctas" data-fade><a class="btn" href="menu-builder.html">Create your menu <i>→</i></a></div>
    </div>
  </div>
</section>'''


# ---------------------------------------------------------------- the two-thali page (thali-new.html)
TN_STEPS = [  # step key, title, which thali, where on it
    ("starters", "Live counters &amp; starters", "a", "centre"),
    ("main", "Main course", "b", "both"),
    ("sweets", "Desserts &amp; sweets", "a", "ring"),
]
TN_DISHES = [  # id, name, step, served as (bowl = katori, dish = shallow brass dish, plated = straight on the thali), diet, image, kind (its slot)
    ("pani-puri", "Pani Puri", "starters", "plated", "veg", "cut/p-pani-puri", "chaat"),
    ("dahi-puri", "Dahi Puri Chaat", "starters", "bowl", "veg", "hd/dahi-puri", "chaat"),
    ("samosa", "Punjabi Samosa", "starters", "plated", "veg", "cut/p-samosa", "snack"),
    ("paneer-tikka", "Paneer Tikka", "starters", "dish", "veg jain", "hd/paneer-tikka", "tandoor"),
    ("chicken-tikka", "Malai Chicken Tikka", "starters", "plated", "nonveg", "cut/p-chicken-tikka", "tandoor"),
    ("tandoori", "Tandoori Chicken", "starters", "dish", "nonveg", "hd/tandoori", "tandoor"),
    ("butter-chicken", "Butter Chicken", "main", "bowl", "nonveg", "hd/butter-chicken", "curry"),
    ("chicken-tikka-masala", "Chicken Tikka Masala", "main", "bowl", "nonveg", "hd/tikka-masala", "curry"),
    ("dal-makhani", "Dal Makhani", "main", "bowl", "veg", "hd/dal-makhani", "dal"),
    ("paneer-makhani", "Paneer Makhani", "main", "bowl", "veg jain", "hd/paneer-makhani", "sabzi"),
    ("palak-paneer", "Palak Paneer", "main", "bowl", "veg jain", "hd/palak-paneer", "sabzi"),
    ("malai-kofta", "Malai Kofta", "main", "bowl", "veg", "cut/dal-makhani", "sabzi"),
    ("dal-tadka", "Dal Tadka", "main", "bowl", "veg jain", "hd/dal-tadka", "dal"),
    ("raita", "Raita", "main", "bowl", "veg jain", "hd/raita", "raita"),
    ("chicken-biryani", "Chicken Biryani", "main", "plated", "nonveg", "hd/chicken-biryani", "rice"),
    ("lamb-biryani", "Lamb Biryani", "main", "plated", "nonveg", "hd/lamb-biryani", "rice"),
    ("jeera-rice", "Jeera Rice", "main", "plated", "veg jain", "hd/jeera-rice", "rice"),
    ("butter-naan", "Butter Naan", "main", "plated", "veg jain", "hd/butter-naan", "bread"),
    ("garlic-naan", "Garlic Naan", "main", "plated", "veg", "hd/garlic-naan", "bread"),
    ("roti-lachha", "Roti &amp; Lachha Paratha", "main", "plated", "veg jain", "hd/roti-lachha", "bread"),
    ("gulab-jamun", "Gulab Jamun", "sweets", "plated", "veg jain", "cut/p-gulab-jamun", "mithai"),
    ("imrati", "Imrati", "sweets", "dish", "veg jain", "hd/imrati", "mithai"),
    ("gajar-halwa", "Gajar Halwa", "sweets", "bowl", "veg", "hd/gajar-halwa", "halwa"),
]


def thali_new_page():
    steps = "".join(f'<button type="button" class="tn-step" data-step="{i}"><b>{i + 1}</b><span>{t}</span></button>' for i, (k, t, _, _) in enumerate(TN_STEPS))
    steps += f'<button type="button" class="tn-step" data-step="{len(TN_STEPS)}"><b>{len(TN_STEPS) + 1}</b><span>Your feast</span></button>'
    groups = ""
    for i, (k, t, _, _) in enumerate(TN_STEPS):
        cards = "".join(
            f'<button type="button" class="tn-card" data-id="{d}" data-name="{n}" data-step="{k}" data-as="{a}" data-diet="{di}" data-kind="{kd}" data-img="img/{im}.webp" style="--n:{j}">'
            f'<span class="tn-pic{"" if a == "plated" else " round"}"><img src="img/{im}.webp" alt="" loading="lazy"></span><span class="tn-name">{n}</span>'
            f'<i class="tn-dot {"nv" if "nonveg" in di else "v"}"></i><b class="tn-tick" aria-hidden="true">✓</b></button>'
            for j, (d, n, s, a, di, im, kd) in enumerate([x for x in TN_DISHES if x[2] == k]))
        groups += f'<div class="tn-group" data-group="{i}"{"" if i == 0 else " hidden"}><p class="tn-hint">Pick as many as you like.</p><div class="tn-cards">{cards}</div></div>'
    plate = lambda key, label: (f'<figure class="tn-plate" data-plate="{key}"><div class="tn-disc"><img class="tn-plate-img" src="img/hd/thali-plain.webp" alt="" width="1544" height="1408">'
                                f'<div class="tn-sheen" aria-hidden="true"></div><div class="tn-food"></div><div class="tn-cloche" aria-hidden="true"></div></div><figcaption>{label}</figcaption></figure>')
    return f'''<section class="tn" aria-label="Prepare your own thali">
  <div class="wrap tn-top">
    <p class="crumbs"><a href="index.html">Home</a> &nbsp;/&nbsp; Prepare your thali</p>
    <h1 class="display">Prepare your <em>wedding thalis.</em></h1>
    <nav class="tn-steps" aria-label="Steps">{steps}</nav>
  </div>
  <div class="wrap tn-grid">
    <div class="tn-stage" data-view="a">
      <div class="tn-glow" aria-hidden="true"></div>
      <div class="tn-track">{plate("a", "Starters &amp; sweets thali")}{plate("b", "Main course thali")}</div>
    </div>
    <aside class="tn-panel">
      <h2 class="tn-title">Live counters &amp; starters</h2>
      <div class="tn-filter" role="group" aria-label="Diet"><button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="veg">Veg</button><button aria-pressed="false" data-f="nonveg">Non-veg</button></div>
      {groups}
      <div class="tn-summary" hidden><ol class="tn-list"></ol></div>
      <div class="tn-nav"><button type="button" class="btn line tn-back">← Back</button><button type="button" class="btn tn-next">Next: main course <i>→</i></button></div>
      <div class="tn-actions" hidden><button type="button" class="btn tn-send">Send on WhatsApp <i>→</i></button><button type="button" class="btn line tn-save">Save picture</button><button type="button" class="btn line tn-clear">Start again</button></div>
      <p class="tn-msg" role="status"></p>
    </aside>
  </div>
</section>
<script src="thali-new.js" defer></script>'''


# ---------------------------------------------------------------- Create your menu (menu-builder.html), for approval
MB_COURSES = [  # key, title, note, [(subgroup, diet, [dishes])]   — from the client's "Bespoke Menu" list
    ("chaat", "Chaat &amp; appetizers", "Served on arrival and at the chaat stall", [
        (None, "veg", ["Papad: Plain, Jeera, Chilli or Black Pepper", "Aloo Papdi Chaat", "Fruit Chaat", "Raj Kachori Chaat", "Bhel Puri / Bhel Chaat", "Samosa Chaat",
                       "Pani Puri / Gol Gappe", "Crisps, Mixed Nuts, Dry Fruit &amp; Nachos", "Exotic Fruit Kebab Skewers"]),
        (None, "nonveg", ["Prawn Crackers"])]),
    ("starters", "Starters &amp; canapés", "From the tandoor, the grill and the fryer", [
        ("Chicken", "nonveg", ["Jeera Chicken", "Malai Chicken Tikka", "Chicken Tikka", "Chicken Achari Tikka", "Chicken Haryali Tikka", "Chicken Kali Mirch Tikka",
                               "Chicken Shashlik", "Chicken Shish Kebab", "Chicken Mince &amp; Vegetable Wraps", "Chicken Seekh Kebab", "Chicken Reshmi Kebab",
                               "Chicken Chapli Kebab", "Chicken Tandoori", "Baby Chicken Tandoori", "Tandoori Chicken Drumsticks", "Chicken Spring Roll",
                               "Baby Chicken Grill", "Chicken Samosa", "Chicken Drumstick", "Chicken Steaks in Black Pepper Sauce", "Chicken Steaks in Peri Peri Sauce",
                               "Chicken Pakora", "Chicken Tikka Platter", "Chicken Kathi Kebab", "Chicken Tikka Jaipur"]),
        ("Lamb", "nonveg", ["Lamb Roast", "Lamb Pasanda", "Tandoori Lamb Chops", "Kashmiri Lamb Chops", "Ginger &amp; Black Pepper Lamb Chops", "Lamb Seekh Kebab",
                            "Achari Lamb Seekh Kebab", "Peri Peri Seekh Kebab", "Lamb Chapli Kebab", "Lamb Shish Kebab", "Lamb Shami Kebab", "Lamb Tikka",
                            "Lamb Achari Tikka", "Lamb Samosa", "Stuffed Peppers with Lamb Mince &amp; Pulao", "Lamb Mince Wraps", "Mixed Kebab Platter"]),
        ("Fish &amp; seafood", "nonveg", ["Amritsari Fish Masala", "Salmon Grill Masala", "Salmon Tikka", "Salmon Tandoori", "Salmon Tikki", "Salmon Pakora", "Fish Pakora",
                                         "Finger Fish Cutlet", "Tawa Fish Masala", "King Prawn Tandoori", "King Prawn Tikka", "King Prawn Achari Tikka",
                                         "King Prawn Shashlik", "King Prawn Tempura", "Garlic Chilli King Prawns"]),
        ("Vegetarian", "veg", ["Aloo Tikki / Sweet Potato &amp; Chana Masala", "Cocktail Vegetable Samosa", "Paneer Muttar Samosa", "Hara Bhara Kebab", "Vegetable Seekh Kebab",
                               "Vegetable Shami Kebab", "Paneer Kathi Kebab", "Shahi Stuffed Mushroom", "Vegetable Spring Roll", "Chilli Potato Wedges",
                               "Cocktail Onion Bhaji", "Vegetable Pakora", "Mixed Pakora: Aloo, Baingan, Gobi, Mushroom, Palak", "Dal Kachori", "Punjabi Kachori",
                               "Paneer Tikka", "Haryali Paneer Tikka", "Paneer Shashlik", "Achari Paneer Tikka", "Chilli Paneer", "Paneer Chutney Pakora",
                               "Achari Baby Roast Potatoes", "Creamy Masala Baby Potatoes", "Spinach Roll", "Aloo Vermicelli Balls"])]),
    ("mains", "Main course", "Curries for the wedding feast", [
        ("Chicken", "nonveg", ["Punjabi Chicken &amp; Vegetables", "Chicken Badami Qorma", "Chicken Achari", "Chicken Adraki (Ginger)", "Chicken Desi Style", "Garlic Chilli Chicken",
                               "Chicken Jalfrezi", "Chicken Karahi", "Chicken Balti", "Chicken Korma", "Chicken Kofta", "Chicken Tikka Masala", "Chicken Tikka Jaipuri",
                               "Chicken Tikka Makhanwala", "Chicken Methi", "Chicken Saag", "Chicken Kofta Palak", "Chicken Choley", "Chicken Black Pepper",
                               "Chicken Manchurian", "Chicken Dopiaza", "Chicken Chow Mein"]),
        ("Lamb", "nonveg", ["Punjabi Lamb Bhuna", "Lamb Rogan Josh", "Lamb Pasanda", "Lamb Jalfrezi", "Lamb Karahi", "Lamb Aloo", "Lamb Desi Style", "Lamb Balti",
                            "Lamb Makhni Masala", "Lamb Achari", "Lamb Kofta", "Lamb Kofta with Eggs", "Lamb Kofta Palak", "Seekh Kebab Masala", "Lamb Palak",
                            "Lamb Aloo Okra Masala", "Lamb Karela", "Lamb Tinda Bhuna", "Lamb Keema Karahi", "Keema Muttar", "Aloo Keema"]),
        ("Fish &amp; seafood", "nonveg", ["King Prawn Karahi", "King Prawn Jalfrezi", "Garlic Chilli King Prawn", "Jaipur King Prawn", "Salmon Karahi", "Salmon Balti",
                                         "Jaipur Salmon Tikka", "Fish Kofta Masala", "Fish Manchurian"]),
        ("Vegetarian", "veg", ["Mixed Vegetable Curry", "Indian Mixed Vegetable Masala", "Tawa Sabji (buffet only)", "Mixed Vegetable Makhni Masala", "Vegetable Kofta",
                               "Quorn Jaipuri", "Vegetable Kofta Palak", "Vegetable Jalfrezi", "Baingan Bharta", "Achari Aloo Brinjal", "Okra Karahi", "Okra Dopiaza",
                               "Achari Bhindi Masala", "Aloo Gobi Palak", "Tinda Dopiaza", "Tinda Masala", "Malai Kofta", "Shahi Paneer", "Paneer Jalfrezi",
                               "Muttar Paneer", "Palak Paneer", "Paneer Kofta Palak", "Paneer Makhni", "Sweetcorn Paneer", "Saag Sweetcorn", "Sarson ka Saag",
                               "Mushroom Palak", "Aloo Gobi", "Aloo Gobi Muttar", "Dum Aloo", "Jeera Aloo", "Aloo Tinda", "Aloo Bhindi", "Aloo Palak", "Aloo Methi",
                               "Aloo Chana Curry", "Palak Choley", "Tinda Choley", "Aloo Choley", "Kabuli Chana", "Aloo Rajmah", "Dal Makhani", "Chana Dal",
                               "Toor Dal / Dal Methi", "Gobi Manchurian", "Vegetable Manchurian", "Vegetable Chow Mein"])]),
    ("rice", "Biryani, pulao &amp; breads", "Made fresh on the day", [
        ("Biryani &amp; pulao", "nonveg", ["Chicken Biryani", "Lamb Biryani"]),
        ("Biryani &amp; pulao", "veg", ["Vegetable Biryani", "Jeera Onion Pulao", "Vegetable Pulao", "Muttar Pulao", "Chana Pulao", "Aloo Pulao", "Spinach Pulao",
                         "Tiranga Pulao", "Fruit Pulao"]),
        ("Breads", "veg", ["Tandoori Naan", "Garlic &amp; Coriander Naan", "Rogni Naan", "Peshwari Naan", "Kulcha Naan", "Onion Kulcha Naan", "Paneer Methi Naan",
                           "Tawa Roti", "Tandoori Roti", "Missi Roti", "Makki Roti", "Tawa Paratha", "Tandoori Paratha", "Aloo Paratha", "Aloo Methi Paratha",
                           "Mooli Paratha", "Dal Paratha", "Puri", "Bhatura"]),
        ("Breads", "nonveg", ["Keema Naan"])]),
    ("sides", "Salads, raita &amp; chutneys", "Accompaniments for the table", [
        ("Salads", "veg", ["Decorative Salad", "Kachumber Salad", "Russian Salad", "Mediterranean Salad", "Lachha Salad with Mint Dressing", "Pasta Salad",
                           "Greek Feta Salad", "Cous Cous Salad", "Caesar Salad", "Ranch Salad", "Beetroot &amp; Red Onion Salad", "Wild Rice Salad", "Mango Salad",
                           "Mixed Bean Salad"]),
        ("Salads", "nonveg", ["Chicken Continental Salad"]),
        ("Raita", "veg", ["Boondi Raita", "Cucumber &amp; Mint Raita", "Pineapple Raita", "Jeera Raita", "Aloo Raita", "Mint Raita", "Mixed Raita", "Onion Raita",
                          "Dahi Bhalle", "Dahi Pakori"]),
        ("Chutneys &amp; pickles", "veg", ["Plum Chutney", "Imli Chutney", "Mango Chutney", "Chilli &amp; Mango Chutney", "Fresh Mint &amp; Coriander Chutney",
                                         "Apple Chutney", "Crushed Chilli Sauce", "Sweet Chilli Sauce", "Spiced Onions", "Green Chillies in Vinegar",
                                         "Green Chilli Pickle", "Mixed Achari Pickle", "Carrot Pickle"])]),
    ("desserts", "Desserts", "For the last dance and the doli", [
        ("Indian sweets", "veg", ["Gulab Jamun with Dairy Ice Cream", "Gulab Jamun with Coconut Ice Cream", "Kala Jamun", "Zarda", "Rasgulla", "Rasmalai", "Barfi",
                                  "Gajrela", "Fresh Jalebi", "Firni", "Kheer", "Falooda Kulfi", "Falooda with Dairy Ice Cream", "Kulfi: Mango, Malai, Pistachio"]),
        ("Puddings &amp; ice cream", "veg", ["Sorbet Selection (20 varieties)", "Italian Ice Cream Selection (20 varieties)", "Individual Fruit Meringue Trifle",
                                            "Pineapple Crumble", "Apple Crumble", "Profiteroles with Chocolate Sauce", "Triple Chocolate Cake", "Cupcake Selection",
                                            "Mango, Strawberry &amp; Passion Fruit Pavlova", "Assorted Gateaux Selection", "Caramel Pudding with Summer Berries",
                                            "Mango Sorbet with Winter Berries", "Fresh Mango Cup with Dairy Ice Cream", "Fresh Fruit Salad", "Exotic Fresh Fruit Platter",
                                            "Ice Cream Stand"]),
        ("After dinner", "veg", ["Tea", "Punjabi Tea", "Green Tea", "Masala Tea", "Coffee", "Mint Chocolates"])]),
    ("drinks", "Drinks", "Lassi, the juice bar and more", [
        (None, "veg", ["Mango Lassi", "Strawberry Lassi", "Original Lassi", "Falooda", "Fresh Orange Juice (juice bar)", "Fresh Watermelon Juice (juice bar)",
                       "Fresh Pineapple Juice (juice bar)", "Fresh Apple Juice (juice bar)", "Fresh Carrot Juice (juice bar)", "Fresh Lemonade", "Fruit Punch",
                       "Ginger Beer", "Iced Tea", "Tropicana Orange Juice", "Rubicon: Mango, Guava, Passion Fruit, Pomegranate and more", "Shloer",
                       "Appletiser / Fruitiser", "Soft drinks &amp; mineral water"])]),
]


MB_BAR = ("bar", "The bar", "Beers, spirits, wine and champagne, served by our bar team", [
    ("Beer &amp; cider", "alcohol", ["Kingfisher", "Cobra", "Budweiser", "Miller", "Becks", "Stella Artois", "Peroni", "Tiger", "Carlsberg", "Fosters", "Sol",
                                    "Holsten Pils", "Heineken", "Furstenberg", "Newcastle Brown Ale", "Magners Cider", "Smirnoff Ice", "Bacardi Breezer"]),
    ("Spirits &amp; malts", "alcohol", ["Smirnoff Vodka", "Bacardi", "Gin", "Chivas Regal", "Johnnie Walker Black Label", "Jack Daniel's", "Bell's", "Amrut Indian Whisky",
                                       "Suntory Japanese Whisky", "Auchentoshan Malt", "Glenmorangie Malt", "Isle of Jura Malt", "Bunnahabhain", "Ledaig",
                                       "Deanston", "Tobermory", "Laphroaig", "Martell Cognac"]),
    ("Wine &amp; champagne", "alcohol", ["Red Wine", "White Wine", "Rosé Wine", "Dehu Brut Tradition NV Champagne", "Moët &amp; Chandon Brut Impérial NV"])])
MB_PHOTO = {"chaat": "s-panipuri", "starters": "px-tandoori", "mains": "s-butter-chicken", "rice": "s-buffet-guests", "sides": "s-chutneys",
            "desserts": "px-jamun", "drinks": "s-mango-shots", "bar": "p-cocktails"}
MB_COMBOS = [  # based on the client's set menus A, B, C and G
    ("The Classic", "Our most-loved Punjabi wedding menu", ["Aloo Papdi Chaat", "Chicken Tikka", "Lamb Seekh Kebab", "Cocktail Vegetable Samosa",
     "Aloo Tikki / Sweet Potato &amp; Chana Masala", "Lamb Aloo", "Chicken Desi Style", "Okra Dopiaza", "Dal Makhani", "Jeera Onion Pulao", "Tandoori Naan",
     "Kulcha Naan", "Jeera Raita", "Kachumber Salad", "Rasmalai", "Exotic Fresh Fruit Platter", "Mango Lassi"]),
    ("Chaat &amp; Grill", "A chaat stall, then the grill", ["Pani Puri / Gol Gappe", "Aloo Papdi Chaat", "Fruit Chaat", "Chicken Tikka", "Chicken Reshmi Kebab",
     "Lamb Seekh Kebab", "Lamb Chapli Kebab", "Lamb Shami Kebab", "Chilli Paneer", "Lamb Rogan Josh", "Punjabi Lamb Bhuna", "Palak Paneer", "Vegetable Pulao",
     "Tandoori Naan", "Dahi Pakori", "Plum Chutney", "Imli Chutney", "Rasmalai", "Individual Fruit Meringue Trifle", "Kingfisher"]),
    ("The Reception", "An elegant evening, from canapés to kulfi", ["King Prawn Tempura", "Aloo Vermicelli Balls", "Chicken Haryali Tikka", "Amritsari Fish Masala",
     "Vegetable Pakora", "Paneer Chutney Pakora", "Lamb Kofta", "Indian Mixed Vegetable Masala", "Muttar Paneer", "Muttar Pulao", "Tandoori Naan", "Rogni Naan",
     "Tawa Paratha", "Dahi Bhalle", "Rasmalai", "Kulfi: Mango, Malai, Pistachio", "Exotic Fresh Fruit Platter", "Dehu Brut Tradition NV Champagne", "Red Wine",
     "White Wine"]),
    ("Vegetarian Feast", "A fully vegetarian table", ["Fruit Chaat", "Vegetable Seekh Kebab", "Paneer Chutney Pakora", "Shahi Stuffed Mushroom",
     "Aloo Tikki / Sweet Potato &amp; Chana Masala", "Baingan Bharta", "Paneer Tikka", "Aloo Gobi Muttar", "Dal Makhani", "Jeera Onion Pulao", "Tandoori Naan",
     "Tawa Paratha", "Missi Roti", "Boondi Raita", "Mixed Achari Pickle", "Fresh Mango Cup with Dairy Ice Cream", "Mango Lassi"]),
]


def menu_builder_page():
    courses = MB_COURSES + [MB_BAR]
    n = len(courses)
    tabs = "".join(f'<button type="button" class="mb-tab" data-i="{i}"><b>{i + 1}</b><span>{t}</span></button>' for i, (k, t, nt, d) in enumerate(courses))
    tabs += f'<button type="button" class="mb-tab" data-i="{n}"><b>✓</b><span>Your menu</span></button>'
    heroes = "".join(f'<div class="mb-hero-img{" on" if i == 0 else ""}" data-i="{i}">{img(MB_PHOTO[k], "(max-width: 900px) 100vw, 50vw", "")}</div>' for i, (k, t, nt, d) in enumerate(courses))
    groups = ""
    for i, (k, t, nt, subs) in enumerate(courses):
        order, bysub = [], {}
        for sub, di, names in subs:
            if sub not in bysub:
                order.append(sub); bysub[sub] = []
            bysub[sub] += [(nm, di) for nm in names]
        blocks = ""
        for sub in order:
            cards = "".join(
                f'<button type="button" class="mb-dish" data-course="{k}" data-name="{nm}" data-diet="{di}" aria-pressed="false">'
                f'<i class="mb-dot {"nv" if di == "nonveg" else "al" if di == "alcohol" else "v"}" aria-hidden="true"></i><span class="mb-dn">{nm}</span><b class="mb-tick" aria-hidden="true">✓</b></button>'
                for nm, di in bysub[sub])
            blocks += (f'<h3 class="mb-sub">{sub}</h3>' if sub else "") + f'<div class="mb-dishes">{cards}</div>'
        special = (f'<form class="mb-special" data-course="{k}"><label><span>Not on our list?</span>'
                   f'<input type="text" maxlength="60" placeholder="Request a special dish for {t.replace("&amp;", "&").lower()}"></label>'
                   f'<button type="submit" class="btn line">Add request</button></form>')
        groups += f'<div class="mb-group" data-i="{i}" data-course="{k}"{"" if i == 0 else " hidden"}><p class="mb-note">{nt}. Pick as many as you like.</p>{blocks}{special}</div>'
    combos = "".join(f'<button type="button" class="mb-combo" data-dishes="{"|".join(ds)}"><b>{nm}</b><span>{sub}</span><i>{len(ds)} dishes</i></button>' for nm, sub, ds in MB_COMBOS)
    # the menu book: cover, one page per course, back cover; each leaf holds two pages
    pages = ['<div class="mbk-pg cover"><div class="mbk-frame"><img src="img/logo-256.png" srcset="img/logo-256.png 1x, img/logo-512.png 2x" alt="" width="90" height="90">'
             '<p class="k">The wedding feast of</p><p class="names"><span class="bn1">Your names</span></p><p class="bd"></p><span class="hint">Your menu</span></div></div>']
    for i, (k, t, nt, d) in enumerate(courses):
        pages.append(f'<div class="mbk-pg course" data-course="{k}"><div class="mbk-photo" style="background-image:url(img/{MB_PHOTO[k]}.webp)"></div>'
                     f'<p class="pn">{["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix"][i]}.</p><h3>{t}</h3><ul></ul><p class="empty">To be chosen</p></div>')
    pages.append('<div class="mbk-pg back"><div class="mbk-frame"><img src="img/logo-256.png" alt="" width="70" height="70"><p class="k">Prepared with love by</p>'
                 '<p class="names">Apna Catering</p><p class="bd">Glasgow · Since 1995</p></div></div>')
    if len(pages) % 2: pages.append('<div class="mbk-pg blank"></div>')
    nl = len(pages) // 2
    leaves = "".join(f'<div class="mbk-leaf" style="z-index:{nl - j}"><div class="mbk-face front">{pages[2 * j]}</div><div class="mbk-face back">{pages[2 * j + 1]}</div></div>' for j in range(nl))
    flat = "".join(f'<section class="mc-course" data-course="{k}"><h3>{t}</h3><ul></ul></section>' for k, t, nt, d in courses)
    return f'''<section class="mb" aria-label="Create your wedding menu">
  <div class="wrap mb-top">
    <p class="crumbs"><a href="index.html">Home</a> &nbsp;/&nbsp; Create your menu</p>
    <h1 class="display">Create your <em>wedding menu.</em></h1>
    <p class="lede">From the chaat counter to the bar, choose course by course and watch your menu book write itself. Start from one of our favourite combos, or build it dish by dish.</p>
    <div class="mb-combos"><p class="eyebrow">Start from a combo</p><div>{combos}</div></div>
    <nav class="mb-tabs" aria-label="Courses">{tabs}</nav>
  </div>
  <div class="wrap mb-grid">
    <div class="mb-pick">
      <div class="mb-hero" aria-hidden="true">{heroes}<div class="mb-hero-shade"></div><h2 class="mb-title">{courses[0][1]}</h2></div>
      <div class="mb-head"><div class="mb-filter" role="group" aria-label="Diet"><button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="veg">Veg</button><button aria-pressed="false" data-f="nonveg">Non-veg</button></div></div>
      <div class="mb-pair" hidden aria-live="polite"><p><b>Pairs beautifully with</b> <span class="mb-pair-for"></span></p><div class="mb-pair-list"></div></div>
      {groups}
      <div class="mb-done" hidden>
        <p class="mb-note">Your menu is ready. Add your names and date, then send it to us for a personal quote and a free tasting. Your menu is saved on this device, so you can come back to it.</p>
        <div class="mb-actions"><button type="button" class="btn mb-send">Send on WhatsApp <i>→</i></button><button type="button" class="btn line mb-email">Email me my menu</button><button type="button" class="btn line mb-print">Print or save as PDF</button><button type="button" class="btn line mb-clear">Start again</button></div>
      </div>
      <div class="mb-nav"><button type="button" class="btn line mb-back" hidden>← Back</button><button type="button" class="btn mb-next">Next: {courses[1][1]} <i>→</i></button></div>
      <p class="mb-msg" role="status"></p>
    </div>
    <aside class="mb-book-col" aria-label="Your menu book">
      <div class="mb-names"><label><span>Your names</span><input class="mbn1" type="text" maxlength="24" placeholder="Name"></label><i>&amp;</i><label><span class="sr">Second name</span><input class="mbn2" type="text" maxlength="24" placeholder="Name"></label><label><span>Date</span><input class="mbd" type="date"></label></div>
      <div class="mbk-wrap"><div class="mbk" data-state="closed">{leaves}</div></div>
      <div class="mbk-ctl"><button type="button" class="mbk-prev" aria-label="Previous page">←</button><span class="mbk-count">0 dishes chosen</span><button type="button" class="mbk-next" aria-label="Next page">→</button></div>
      <button type="button" class="mb-peek btn" hidden>View your menu <b>0</b></button>
    </aside>
  </div>
  <article class="mc" aria-hidden="true"><div class="mc-in"><img class="mc-logo" src="img/logo-256.png" alt="" width="70" height="70"><p class="mc-kicker">The wedding feast of</p><p class="mc-names"></p><p class="mc-date"></p>{flat}<p class="mc-foot">Prepared with love by Apna Catering · Glasgow · Since 1995</p></div></article>
</section>
<script src="menu-builder.js" defer></script>'''


# ---------------------------------------------------------------- pages
HERO_A = f'''<section class="hero">
  <div class="hero-media">{img("b-hall", "100vw", "", lazy=False)}</div>
  <div>
    <p class="eyebrow c" data-fade>Wedding caterers · Glasgow since 1995</p>
    <h1 class="display" data-fade style="--d:.1s">The wedding feast,<br><em>beautifully served.</em></h1>
    <p class="lede" data-fade style="--d:.25s">Since 1995, Glasgow families have trusted one kitchen with their biggest day. Anand Karaj and Hindu weddings, Nikah and Walima, cooked fresh for a hundred guests or a thousand.</p>
    <div class="ctas" data-fade style="--d:.4s"><a href="contact.html" class="btn">Check your date <i>→</i></a><a href="#menu" class="btn line">See the menu</a></div>
    <div class="hero-foot" data-fade style="--d:.55s"><span><b>1995</b>Family kitchen</span><span><b>1,000+</b>Guests at one wedding</span><span><b>5</b>Ceremonies, five menus</span></div>
  </div>
</section>'''

HOME = f'''{hero_b() if THEME == "b" else HERO_A}

<section class="sec paper">{ORN}
  {rose("tr")}
  <div class="wrap intro-grid">
    <div>
      <p class="eyebrow" data-fade>Our promise</p>
      <h2 class="h2"{" data-candle" if THEME == "b" else " data-fade"}>Every plate leaves our kitchen as if it were going to <em>our own table.</em></h2>
      <p class="lede" data-fade>For thirty years one Glasgow family has cooked for Scotland’s biggest days, from an intimate roka to a thousand-guest reception. We use fresh ingredients from trusted suppliers and serve them with the care your guests will notice.</p>
      <div class="stats" data-fade><div><b>30</b><span>Years of weddings</span></div><div><b>3</b><span>Faith traditions, deeply understood</span></div><div><b>1</b><span>Team from first call to last plate</span></div></div>
      <p style="margin-top:34px" data-fade><a href="about.html" class="link">Read our story <span>→</span></a></p>
    </div>
    <div class="intro-figs">{arch("p-tablesetting", "A table set with fine china and crystal", cls="framed")}{arch("px-jamun", "Gulab jamun", d=.3)}</div>
  </div>
</section>

{stage()}{"\n\n" + planner() if THEME == "b" else ""}

{menu_board()}{"\n\n" + thali_teaser() if THEME == "b" else ""}

{GLASS}

{home_gallery()}

{process(board=True)}

{quotes()}

{countdown() if THEME == "b" else cta()}'''

ABOUT = f'''{phero("Our story", "Love for food, <em>since 1995.</em>", "A Glasgow family kitchen that has grown up with the city’s Asian community, one celebration at a time.", "p-tablesetting", "")}

<section class="sec">
  {rose("tr")}
  <div class="wrap split">
    <div>{arch("p-karahi", "A rich curry in a brass karahi", cls="framed")}</div>
    <div>
      <p class="eyebrow" data-fade>Who we are</p>
      <h2 class="h2" data-fade>A family kitchen that grew up with <em>Glasgow’s Asian community.</em></h2>
      <p class="lede dropcap" data-fade>Since 1995 we have cooked quality Indian and Punjabi dishes for the biggest days in families’ lives, blessing weddings with an inventive menu of delights.</p>
      <p class="lede" data-fade>Our team works with one mission: to uphold the values of every family we cook for. We use fresh ingredients from trusted suppliers, including small local family farms.</p>
      <p class="pull" data-fade>“There is no sincerer love than the love of food.”<small>George Bernard Shaw</small></p>
    </div>
  </div>
</section>

<section class="sec sand">
  <div class="wrap center">
    <p class="eyebrow" data-fade>How we work</p>
    <h2 class="h2" data-fade>From our kitchen <em>to your table.</em></h2>
    <div class="team deal">
      <figure style="--i:0">{arch("team-waiter", "A waiter carrying plated dishes", "(max-width: 900px) 45vw, 22vw", wipe=False)}<figcaption>Served with care</figcaption></figure>
      <figure style="--i:1">{arch("team-chef", "A chef plating dishes at the pass", "(max-width: 900px) 45vw, 22vw", wipe=False)}<figcaption>Finished by hand</figcaption></figure>
      <figure style="--i:2">{arch("team-pass", "Chefs preparing dishes together in a kitchen", "(max-width: 900px) 45vw, 22vw", wipe=False)}<figcaption>Prepared together</figcaption></figure>
      <figure style="--i:3">{arch("team-wok", "A chef cooking over a live flame", "(max-width: 900px) 45vw, 22vw", wipe=False)}<figcaption>Cooked fresh</figcaption></figure>
    </div>
  </div>
</section>

<section class="sec paper">{ORN}
  <div class="wrap center">
    <p class="eyebrow" data-fade>Why families choose us</p>
    <h2 class="h2" data-fade>Three promises, <em>since 1995.</em></h2>
    <div class="pins" data-pins>
      <span class="pins-ghost" aria-hidden="true">1995</span>
      <article class="pin-card" style="--r:-6" tabindex="0"><i class="pin" aria-hidden="true"></i><b>i.</b><h3>Always fresh</h3><p>Every dish is cooked on the day from fresh ingredients, never reheated or bought in.</p><span class="pin-no" aria-hidden="true">[ 1 ]</span></article>
      <article class="pin-card" style="--r:4" tabindex="0"><i class="pin" aria-hidden="true"></i><b>ii.</b><h3>Your traditions first</h3><p>Gurdwara rules, satvik and Jain kitchens, halal meat: agreed with your family and respected throughout.</p><span class="pin-no" aria-hidden="true">[ 2 ]</span></article>
      <article class="pin-card" style="--r:-3" tabindex="0"><i class="pin" aria-hidden="true"></i><b>iii.</b><h3>One team</h3><p>Food, staff, china, equipment and event management from one family business, start to finish.</p><span class="pin-no" aria-hidden="true">[ 3 ]</span></article>
    </div>
  </div>
</section>

{process("From first call <em>to final course.</em>", paper=False, photos=False)}

{quotes()}

{cta("Your celebration, <em>our kitchen.</em>", "Thirty years of weddings, rokas and receptions. Let’s plan yours.")}'''

TRAD = [
    ("sikh", "Sikh weddings", "p-henna", "Anand Karaj &amp; reception", "From the Roka and Chunni to the Jaggo, the Milni and the Anand Karaj, then the reception that night. We plan every event and respect Gurdwara customs.",
     ["Vegetarian Gurdwara breakfast and langar-style service, with no meat, eggs or alcohol", "Milni tea with pakoras, samosas and fresh mithai", "Jaggo-night chaat and live tandoor stations", "Full Punjabi reception: makki di roti, sarson da saag, butter chicken"], "Sikh wedding"),
    ("hindu", "Hindu weddings", "b-mandap", "Haldi, sangeet, pheras &amp; reception", "A Hindu wedding runs over several days, and every day deserves its own menu, with your family’s dietary customs at the centre.",
     ["Pure vegetarian, satvik and Jain menus, with no onion or garlic where needed", "Haldi brunch: puri chole, kachori and fresh jalebi", "Sangeet chaat stalls: gol gappe, papdi chaat, aloo tikki", "Thali or buffet in Punjabi, Gujarati and South Indian styles"], "Hindu wedding"),
    ("events", "Parties &amp; corporate", "p-toast", "Celebrations of every size", "Rokas, milestone birthdays, anniversaries and office Diwali, Eid and Vaisakhi events, with the same kitchen scaled to your guest list.",
     ["Canapé receptions and bowl food", "Office Diwali, Eid and Vaisakhi events", "Birthdays, anniversaries and family reunions", "Delivered buffets or full service"], "Private party"),
    ("muslim", "Nikah &amp; Walima", "p-biryanibowl", "Nikah &amp; Walima", "Generous menus for the Nikah and Walima, with requirements agreed with your family at the first consultation and respected throughout.",
     ["Lamb rogan josh, biryani, seekh and chapli kebabs", "Elegant plated or banquet-style service", "Dessert buffets with rasmalai and kulfi"], "Muslim wedding"),
]


def traditions():
    tabs = "".join(f'<button role="tab" id="t-{k}" aria-controls="p-{k}" aria-selected="{"true" if i == 0 else "false"}">{n}</button>' for i, (k, n, *_r) in enumerate(TRAD))
    panels = ""
    for i, (k, n, im, h, p, ticks, occ) in enumerate(TRAD):
        lis = "".join(f"<li>{t}</li>" for t in ticks)
        panels += f'''
    <div class="tpanel split" id="p-{k}" role="tabpanel" aria-labelledby="t-{k}"{"" if i == 0 else " hidden"}>
      <div>{arch(im, "", cls="framed")}</div>
      <div><h3 class="h2" style="font-size:clamp(34px,3.6vw,52px)">{h}</h3><p class="lede">{p}</p><ul class="ticks">{lis}</ul><a href="contact.html" class="btn" data-occasion="{occ}">Plan your celebration <i>→</i></a></div>
    </div>'''
    return f'''<section class="sec" id="traditions">
  {rose("tl")}
  <div class="wrap">
    <div class="center"><p class="eyebrow" data-fade>Weddings</p><h2 class="h2" data-fade>Sikh and Hindu weddings, <em>done properly.</em></h2></div>
    <div class="tabs" role="tablist" aria-label="Wedding tradition">{tabs}</div>{panels}
  </div>
</section>'''


STATIONS = [("s-panipuri", "Chaat &amp; street-food stations", "Gol gappe, papdi chaat and aloo tikki, made fresh in front of your guests."),
            ("px-tandoori", "Live tandoor &amp; grill", "Chefs at the tandoor and grill, bringing the kitchen to the party."),
            ("px-jamun", "Dessert &amp; mithai bars", "Rasmalai, gulab jamun, jalebi made live, kulfi and a chocolate fountain."),
            ("p-tablesetting", "Table service", "Fine china, polished cutlery, linen and a waiting team who set and clear."),
            ("s-buffet-guests", "Banquet buffets", "Polished chafing dishes and dressed buffet tables for any number of guests."),
            ("s-mango-shots", "Drinks &amp; mocktail bars", "Juice bars, mocktails and drinks fountains, plus ice cream and candyfloss.")]

SERVICES = f'''{phero("Weddings &amp; events", "Every tradition, <em>beautifully served.</em>", "Sikh and Hindu weddings at the heart of it, with live stations, desserts and full event service from one team.", "b-mandap", "")}

{traditions()}

<section class="sec sand">
  <div class="wrap center">
    <p class="eyebrow" data-fade>Live stations &amp; extras</p>
    <h2 class="h2" data-fade>Theatre your guests <em>will remember.</em></h2>
    <div class="stations" style="text-align:left">''' + "".join(f'''
      <article class="station" data-fade style="--d:{(i % 3) * .12:.2f}s">{arch(s[0], "", "(max-width: 900px) 45vw, 30vw", wipe=False)}<b>0{i + 1}</b><h3>{s[1]}</h3><p>{s[2]}</p></article>''' for i, s in enumerate(STATIONS)) + f'''
    </div>
  </div>
</section>

<section class="sec paper">''' + ORN + f'''
  <div class="wrap">
    <div class="center"><p class="eyebrow" data-fade>Every occasion</p><h2 class="h2" data-fade>Every chapter <em>deserves a feast.</em></h2></div>
    <ul class="occ">
      <li data-fade><a href="contact.html" data-occasion="Engagement / Roka"><b>i.</b><h3>Engagements &amp; roka</h3><span>Canapés, chaat and mithai for both families.</span></a></li>
      <li data-fade><a href="contact.html" data-occasion="Mehndi / Sangeet"><b>ii.</b><h3>Mehndi &amp; sangeet</h3><span>Chaat stalls and live grills that keep the dance floor going.</span></a></li>
      <li data-fade><a href="contact.html" data-occasion="Birthday"><b>iii.</b><h3>Milestone birthdays</h3><span>From first birthdays to eightieths.</span></a></li>
      <li data-fade><a href="contact.html" data-occasion="Anniversary"><b>iv.</b><h3>Anniversaries</h3><span>Intimate dinners or family gatherings.</span></a></li>
      <li data-fade><a href="contact.html" data-occasion="Corporate event"><b>v.</b><h3>Corporate events</h3><span>Client dinners and Diwali, Eid and Vaisakhi parties.</span></a></li>
    </ul>
  </div>
</section>{"\n\n" + planner() if THEME == "b" else ""}

{cta(rose_pos="br")}'''

SIG = [("s-butter-chicken", "The Classic", "Aloo papdi chaat · Chicken tikka &amp; lamb seekh kebab · Lamb aloo curry · Chicken desi style · Dal makhani · Rasmalai"),
       ("s-dahi-puri", "Chaat &amp; Grill", "Chaat stall: gol gappe, papdi &amp; fruit chaat · Mixed kebab platter · Lamb rogan josh · Chicken bhuna · Palak paneer"),
       ("p-tablesetting", "The Reception", "Canapés · Haryali tikka · Amritsari fish · Punjabi turka chicken · Bread basket · Kulfi selection"),
       ("s-saag-makki", "The Punjab Table", "Baingan palak pakora · Fish masala · Lamb saag · Tinda masala · Makki di roti &amp; bhatura · Boondi raita")]

MENUS = f'''{phero("Menus", "Start with a classic, <em>make it yours.</em>", "Four signature menus our families return to, and every dish we cook, ready to mix and match.", "s-buffet-guests", "")}

<section class="sec paper">{ORN}
  {rose("tr")}
  <div class="wrap center">
    <p class="eyebrow" data-fade>Signature menus</p>
    <h2 class="h2" data-fade>Four menus families <em>love.</em></h2>
    <p class="lede" data-fade>Each can be changed dish by dish. Prices depend on guest numbers and service style; ask for a per-head quote.</p>
    <div class="sig">''' + "".join(f'''
      <article data-fade style="--d:{i * .12:.2f}s">{arch(s[0], "", "(max-width: 1000px) 45vw, 22vw", wipe=False)}<b>{["i.", "ii.", "iii.", "iv."][i]}</b><h3>{s[1]}</h3><p>{s[2]}</p></article>''' for i, s in enumerate(SIG)) + f'''
    </div>
  </div>
</section>

<div class="sand">{menu_board()}</div>{"\n\n" + thali_teaser() if THEME == "b" else ""}

{cta("Your menu is <em>ready to taste.</em>", "Send us the dishes you picked and we’ll arrange a tasting with our chefs.")}'''

FAQ = [("How much should we budget per guest?", "It depends on the menu, the number of events and the style of service. Tell us your date, guest numbers and traditions and we’ll send a clear per-head quote, with no hidden extras for staff, china or equipment."),
       ("Do you cater at Gurdwaras?", "Yes. For the Anand Karaj we serve a vegetarian breakfast and langar-style meal with no meat, eggs or alcohol, and we follow each Gurdwara’s own rules on kitchen use and service."),
       ("Can you do pure vegetarian, satvik or Jain menus?", "Yes. We cook fully vegetarian menus for Hindu ceremonies, and satvik and Jain menus with no onion or garlic, prepared separately."),
       ("Do you offer a tasting before we book?", "Yes. Once you’ve shortlisted a menu, you’re invited to a tasting with our chefs so the family can try every dish before deciding."),
       ("Do you cater outdoors and outside Glasgow?", "Yes. We cater marquees, gardens and country-house venues across Scotland, with our own field kitchens, live grills and full waiting team.")]

OCCASIONS = ["Sikh wedding", "Hindu wedding", "Engagement / Roka", "Mehndi / Sangeet", "Reception", "Birthday", "Anniversary", "Corporate event", "Private party", "Muslim wedding"]
OCC_LABEL = {"Muslim wedding": "Nikah / Walima"}

CONTACT = f'''{phero("Contact", "Is your date <em>still available?</em>", "Wedding season dates go early. Share a few details and we’ll confirm availability and arrange a tasting.", "p-mandap", "").replace('<section class="phero">', '<section class="phero light">', 1)}

<section class="sec paper">{ORN}
  {rose("tr")}
  <div class="wrap contact-grid">
    <div>
      <p class="eyebrow" data-fade>Talk to us</p>
      <h2 class="h2" data-fade>We reply within <em>one working day.</em></h2>
      <div class="lines" data-fade>
        <a href="tel:+447818478036"><small>Call</small>07818 478036</a>
        <a href="tel:+447828218002"><small>Or call</small>07828 218002</a>
        <a href="mailto:hello@apnacatering.co.uk"><small>Email</small>hello@apnacatering.co.uk</a>
        <a href="https://wa.me/447818478036" target="_blank" rel="noopener"><small>WhatsApp</small>Message us</a>
        <a href="https://maps.google.com/?q=4+Glebe+Street,+East+Kilbride,+G74+4LY" target="_blank" rel="noopener"><small>Visit us</small>4 Glebe Street, East Kilbride, Glasgow, Scotland G74 4LY</a>
      </div>
    </div>
    <div class="form" data-fade style="--d:.15s">
      <form id="enquiry" novalidate onsubmit="return false" data-key="''' + FORM_KEY + '''"><input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <fieldset><legend>What are you celebrating?</legend><div class="chips">''' + "".join(
    f'<label><input type="radio" name="occasion" value="{o}"><span>{OCC_LABEL.get(o, o)}</span></label>' for o in OCCASIONS) + '''</div></fieldset>
        <fieldset><legend>The details</legend>
          <div class="fields">
            <label class="field"><span>Date</span><input type="date" name="date"></label>
            <label class="field"><span>Guests</span><input type="number" name="guests" min="10" step="10" placeholder="250"></label>
            <label class="field full"><span>Venue or town</span><input type="text" name="venue" placeholder="e.g. Glasgow Gurdwara, or a marquee in Perthshire"></label>
            <label class="field"><span>Your name</span><input type="text" name="name" autocomplete="name"></label>
            <label class="field"><span>Phone</span><input type="tel" name="phone" autocomplete="tel"></label>
            <label class="field full"><span>Email (optional)</span><input type="email" name="email" autocomplete="email"></label>
            <label class="field full"><span>Anything else?</span><textarea name="message" placeholder="Number of events, dietary needs, style of service…"></textarea></label>
          </div>
        </fieldset>
        <p class="form-picks"></p>
        <p class="form-err" role="alert"></p>
        <div class="form-actions">''' + ('<button type="submit" class="btn" data-send="form">Send enquiry <i>→</i></button><button type="button" class="btn line" data-send="whatsapp">Send on WhatsApp</button>' if FORM_KEY else '<button type="button" class="btn" data-send="whatsapp">Send on WhatsApp <i>→</i></button><button type="button" class="btn line" data-send="email">Send by email</button>') + '''</div>
      </form>
      <div class="form-done"><h3 class="h2" style="font-size:44px">Thank you.</h3><p class="lede form-done-msg" style="margin:0 auto">Your message is ready to send. We’ll be in touch within one working day.</p></div>
    </div>
  </div>
</section>

<section class="sec paper">''' + ORN + '''
  <div class="wrap center">
    <p class="eyebrow" data-fade>Questions</p>
    <h2 class="h2" data-fade>Families often <em>ask us.</em></h2>
    <div class="faq" style="text-align:left">''' + "".join(f'<details data-fade{" open" if i == 0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(FAQ)) + '''</div>
  </div>
</section>'''

PRELOAD_HOME = ('<link rel="preload" as="image" href="img/b-hall.webp" imagesrcset="img/b-hall.webp 1200w, img/b-hall-2400.webp 2400w, '
                'img/b-hall-3840.webp 3840w" imagesizes="100vw">')

SITE = {
    "index.html": ("Apna Catering — Sikh & Hindu Wedding Caterers, Glasgow", "Glasgow’s family wedding caterers since 1995. Sikh and Hindu weddings, mehndis and receptions for a hundred guests or a thousand.", HOME, PRELOAD_HOME),
    "about.html": ("Our Story — Apna Catering, Glasgow", "A Glasgow family kitchen cooking for weddings and celebrations since 1995.", ABOUT, ""),
    "services.html": ("Weddings & Events — Apna Catering", "Sikh and Hindu wedding catering, live stations, dessert bars and full event service across Scotland.", SERVICES, ""),
    "menus.html": ("Menus — Apna Catering", "Signature wedding menus and every dish we cook, ready to mix and match.", MENUS, ""),
    "contact.html": ("Get a Quote — Apna Catering", "Check your date and get a per-head quote for your wedding or celebration.", CONTACT, ""),
}

if THEME == "b":
    SITE["menu-builder.html"] = ("Create Your Menu — Apna Catering", "Choose your wedding menu course by course, from chaat to desserts, and send it to us for a quote.", menu_builder_page(), '<link rel="stylesheet" href="menu-builder.css">')
    SITE["gallery.html"] = ("Gallery — Apna Catering", "Walk through a candlelit hallway of the dishes and service we bring to weddings across Scotland.", hall(), '<link rel="stylesheet" href="hall.css">')
    SITE["thali-new.html"] = ("Create Your Menu — Apna Catering", "Create your wedding menu.", '<section class="sec"><div class="wrap"><p class="lede">Taking you to <a href="menu-builder.html">Create your menu</a>…</p></div></section><script>location.replace("menu-builder.html")</script>', '<meta http-equiv="refresh" content="0; url=menu-builder.html">')
    # the old thali page now forwards to the new one, so links already shared keep working
    SITE["thali.html"] = ("Create Your Menu — Apna Catering", "Create your wedding menu.", '<section class="sec"><div class="wrap"><p class="lede">Taking you to <a href="menu-builder.html">Create your menu</a>…</p></div></section><script>location.replace("menu-builder.html")</script>', '<meta http-equiv="refresh" content="0; url=menu-builder.html">')



def night(html):
    def sub(m):
        name, size = m.group(1), m.group(2) or ""
        if name not in NIGHT:
            return m.group(0)
        new = NIGHT[name]
        if size == "-3840":
            size = "-2720"
        return f"img/{new}{size}.webp"
    return re.sub(r"img/([a-z0-9-]+?)(-2400|-2720|-3840)?\.webp", sub, html)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for fn, (title, desc, body, pre) in SITE.items():
        html = page(fn, title, desc, body, pre)
        if THEME == "b":
            html = night(html).replace("The wedding feast,<br><em>beautifully served.</em>", "A feast fit for<br><em>the maharaja.</em>")
        with open(os.path.join(OUT, fn), "w") as f:
            f.write(html)
        print("wrote", os.path.join(OUT, fn))
    if THEME == "b":
        # a self-contained folder: its own copies of the code and only the images it uses
        for f in ("site.css", "site.js", "durbar.css", "durbar.js", "thali-new.css", "thali-new.js", "hall.css", "hall.js", "loader.css", "loader.js", "music.js", "jharokha.js", "jharokha2.js", "jharokha3d.js", "jharokha-photo.js", "menu-builder.css", "menu-builder.js") + (("polish.css", "polish.js") if POLISH else ()):
            shutil.copy(f, os.path.join(OUT, f))
        used = set()
        for fn in os.listdir(OUT):
            if fn.endswith((".html", ".css", ".js")):
                used |= set(re.findall(r"img/[A-Za-z0-9._/-]+?\.(?:webp|png|jpg)", open(os.path.join(OUT, fn)).read()))
        os.makedirs(os.path.join(OUT, "img", "cut"), exist_ok=True)
        graded = 0
        for u in sorted(used):
            if not os.path.exists(u):
                print("missing", u)
                continue
            dst = os.path.join(OUT, u)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if is_photo(u):
                newest = max(os.path.getmtime(u), os.path.getmtime("grade.py"))
                if not os.path.exists(dst) or os.path.getmtime(dst) < newest:
                    grade(Image.open(u)).save(dst, "WEBP", quality=74 if re.search(r"-(2400|2720|3840)\.webp$", u) else 82, method=6)
                    graded += 1
            else:
                shutil.copy(u, dst)
        print("graded", graded, "photos")
        # background music and its listening page
        if os.path.isdir("audio"):
            shutil.copytree("audio", os.path.join(OUT, "audio"), dirs_exist_ok=True)
        if os.path.isdir("vendor"):
            shutil.copytree("vendor", os.path.join(OUT, "vendor"), dirs_exist_ok=True)
        if os.path.exists("entrance-demo.html"):
            shutil.copy("entrance-demo.html", os.path.join(OUT, "entrance-demo.html"))
        if os.path.exists("curtain-demo.html"):
            shutil.copy("curtain-demo.html", os.path.join(OUT, "curtain-demo.html"))
        if os.path.exists("music-demo.html"):
            shutil.copy("music-demo.html", os.path.join(OUT, "music-demo.html"))
        if OUT != "durbar" and os.path.exists("durbar/vercel.json"):
            shutil.copy("durbar/vercel.json", os.path.join(OUT, "vercel.json"))  # clean URLs and image caching, same as the main site
        print("copied", len(used), "images")
