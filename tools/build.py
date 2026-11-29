"""Builds the inner pages from shared parts.

Run from the repo root:  python3 tools/build.py
Each page body lives in tools/pages/<name>.html with a small header block:

    title: Page title
    description: Meta description
    path: /work/akkermy/
    ---
    <main>...</main>

The homepage (index.html) is hand-written because its nav differs.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"
CAL = "https://cal.com/leigh-foley-sykli2/30min"

sprite = (TOOLS / "_sprite.html").read_text()
footer = (TOOLS / "_footer.html").read_text()

HEAD = """<!doctype html>
<html lang="en-GB" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
{robots}<link rel="canonical" href="https://leighfoleydesign.com{path}">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="https://leighfoleydesign.com{path}">
<meta property="og:image" content="https://leighfoleydesign.com/assets/img/og.jpg">
<meta name="theme-color" content="#fcfcfa">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
<script>document.documentElement.classList.remove('no-js')</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
"""

NAV = f"""
<header class="site-nav is-simple">
  <nav class="nav-pill" aria-label="Main">
    <a class="nav-logo" href="/" aria-label="Leigh Foley Design, home"><img src="/assets/img/logo.svg" alt="" width="117" height="34"></a>
    <a class="btn btn-accent" href="{CAL}" target="_blank" rel="noopener">Book a call</a>
  </nav>
</header>
"""

TAIL = """
<script src="/assets/js/vendor/gsap.min.js" defer></script>
<script src="/assets/js/vendor/ScrollTrigger.min.js" defer></script>
<script src="/assets/js/site.js" defer></script>
</body>
</html>
"""

BOOKING = f"""
  <section class="booking" id="book" aria-labelledby="book-title">
    <div class="booking-panel on-dark">
      <div class="booking-copy">
        <p class="eyebrow">Get started</p>
        <h2 class="h-xl" id="book-title">Let's make your store<br> <span class="serif gold-on-dark">easier</span> to buy&nbsp;from.</h2>
        <p class="lede">Book a free 30-minute call and I'll give you 3 quick wins. Or start smaller: send your store and get 2 free trust&nbsp;fixes.</p>
      </div>
      <div class="booking-options">
        <div class="option">
          <h3>Free 30-min call</h3>
          <p>3 quick wins, and a fixed quote within 48 hours.</p>
          <a class="btn btn-accent" href="{CAL}" target="_blank" rel="noopener">Book a time</a>
        </div>
        <div class="option">
          <h3>2 free trust fixes</h3>
          <p>A 5-minute video and 2 designs, within 5 working days.</p>
          <a class="btn btn-outline" href="/trust-fixes/">Get 2 free trust fixes</a>
        </div>
      </div>
    </div>
  </section>
"""


def build(src: pathlib.Path):
    raw = src.read_text()
    meta_txt, body = raw.split("\n---\n", 1)
    meta = {}
    for line in meta_txt.strip().splitlines():
        k, v = line.split(":", 1)
        meta[k.strip()] = v.strip()
    out_path = meta["out"]
    robots = '<meta name="robots" content="noindex">\n' if meta.get("noindex") == "yes" else ""
    body = body.replace("{{BOOKING}}", BOOKING).replace("{{CAL}}", CAL)
    html = HEAD.format(title=meta["title"], description=meta["description"], path=meta["path"], robots=robots)
    schema_file = TOOLS / "schema" / (src.stem + ".html")
    if schema_file.exists():
        html = html.replace("</head>", schema_file.read_text() + "</head>")
    html += sprite + "\n" + NAV + body + "\n" + footer + TAIL
    dest = ROOT / out_path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html)
    print("built", out_path)


for page in sorted((TOOLS / "pages").glob("*.html")):
    build(page)
