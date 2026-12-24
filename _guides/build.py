"""Builds the Name Changer guide pages from the content fragments in this folder, and the tool
pages (such as the free deed poll maker) from the fragments in _pages/.

Usage, from the repo folder: python3 _guides/build.py .
"""

import datetime
import html
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
SITE = pathlib.Path(sys.argv[1])
UPDATED_ISO = "2026-11-28"
UPDATED = "28 November 2026"
BASE = "https://namechanger.co.uk"

ORDER = [
    "change-your-name-after-marriage",
    "change-your-name-by-deed-poll",
    "change-your-name-after-divorce",
    "who-to-tell-when-you-change-your-name",
]


def load(slug):
    text = (HERE / f"{slug}.html").read_text()
    _, front, body = text.split("---\n", 2)
    meta = dict(line.split(": ", 1) for line in front.strip().splitlines())
    meta["slug"] = slug
    meta["body"] = body.strip()
    return meta


guides = [load(s) for s in ORDER]

index = (SITE / "index.html").read_text()
sprite = re.search(r"    <!-- Icons .*?</svg>\n", index, re.S).group(0)
footer = re.search(r"    <svg class=\"wave wave-footer\".*?</footer>\n", index, re.S).group(0)
footer = (
    footer.replace('src="images/', 'src="/images/')
    .replace('href="privacy-policy.html"', 'href="/privacy-policy.html"')
)
assert 'href="/guides/"' in footer, "footer should link to the guides"


def esc(s):
    return html.escape(s, quote=True)


def header():
    return """    <a class="skip-link" href="#main">Skip to content</a>

    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="/"
          ><img src="/images/logo-nav.png" alt="Name Changer" width="120" height="54"
        /></a>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-menu">Menu</button>
        <nav id="site-menu" aria-label="Main">
          <ul class="nav-links">
            <li><a href="/#how">How it works</a></li>
            <li><a href="/#packages">Price</a></li>
            <li><a href="/guides/">Guides</a></li>
            <li><a href="/#faq">FAQs</a></li>
          </ul>
        </nav>
        <a class="btn btn-light btn-small" href="https://app.namechanger.co.uk/start">Make your plan</a>
      </div>
    </header>
"""


def head(title, description, url, og_type, jsonld, extra=""):
    return f"""<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{esc(title)} | Name Changer</title>
    <meta name="description" content="{esc(description)}" />
    <link rel="canonical" href="{url}" />
    <meta name="theme-color" content="#5f4def" />

    <meta property="og:type" content="{og_type}" />
    <meta property="og:url" content="{url}" />
    <meta property="og:title" content="{esc(title)}" />
    <meta property="og:description" content="{esc(description)}" />
    <meta property="og:image" content="{BASE}/images/meta-cover.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Name Changer logo" />
    <meta name="twitter:card" content="summary_large_image" />

    <script type="application/ld+json">
{json.dumps(jsonld, indent=2, ensure_ascii=False)}
    </script>

    <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/open-sans-400.woff2" crossorigin />
    <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/open-sans-700.woff2" crossorigin />
    <link rel="stylesheet" href="/assets/site.css" />
{extra}    <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32.png" />
    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png" />
  </head>
  <body>
"""


def tail(extra=""):
    return footer + f"""
    <script src="/assets/site.js"></script>
{extra}  </body>
</html>
"""


ORG = {"@type": "Organization", "name": "Name Changer", "url": BASE + "/"}

CTA = """<aside class="cta-box">
  <h2>Make your plan, free</h2>
  <p>
    Answer a few questions and we'll put everyone you need to tell in the right order, with the
    proof each one needs. What you type stays on your device.
  </p>
  <a class="btn btn-primary" href="https://app.namechanger.co.uk/">Make my plan</a>
  <p class="cta-more">
    Want us to do the admin? Name Changer can prepare the paperwork for everyone who needs to know
    your new name, and send most of it for you.
    <a href="mailto:support@namechanger.co.uk?subject=Done%20for%20you">Email us</a> to ask for it.
  </p>
</aside>
"""


def indent(block, n):
    pad = " " * n
    return "\n".join(pad + line if line.strip() else "" for line in block.splitlines())


def long_date(iso):
    d = datetime.date.fromisoformat(iso)
    return f"{d.day} {d:%B %Y}"


for g in guides:
    url = f"{BASE}/guides/{g['slug']}/"
    # A guide changed since the last check of them all says so with "updated: YYYY-MM-DD" at the top
    updated_iso = g.get("updated", UPDATED_ISO)
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": g["h1"],
            "description": g["description"],
            "mainEntityOfPage": url,
            "dateModified": updated_iso,
            "datePublished": UPDATED_ISO,
            "image": f"{BASE}/images/meta-cover.png",
            "author": ORG,
            "publisher": {**ORG, "logo": {"@type": "ImageObject", "url": f"{BASE}/images/name-changer-logo.png"}},
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Guides", "item": BASE + "/guides/"},
                {"@type": "ListItem", "position": 3, "name": g["h1"], "item": url},
            ],
        },
    ]
    body = g["body"]
    # The call to action goes after the guide itself, before its sources
    if "<h2>Sources</h2>" in body:
        body = body.replace("<h2>Sources</h2>", CTA + "\n<h2>Sources</h2>", 1)
    else:
        body = body + "\n\n" + CTA
    related = "\n".join(
        f'  <li><a href="/guides/{o["slug"]}/">{esc(o["h1"])}</a></li>' for o in guides if o is not g
    )
    article = f"""<nav class="breadcrumb" aria-label="Breadcrumb">
  <a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/guides/">Guides</a>
</nav>
<article>
<h1>{esc(g["h1"])}</h1>
<p class="updated">Updated {long_date(updated_iso)}. General information for England and Wales, not legal advice.</p>
{body}
</article>
<section class="related">
<h2>More guides</h2>
<ul>
{related}
</ul>
</section>"""
    page = (
        head(g["title"], g["description"], url, "article", jsonld)
        + sprite
        + "\n"
        + header()
        + """
    <main id="main" class="page guide">
      <div class="container narrow">
"""
        + indent(article, 8)
        + """
      </div>
    </main>

"""
        + tail()
    )
    out = SITE / "guides" / g["slug"] / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page)
    print("wrote", out.relative_to(SITE))

# Guides index
url = f"{BASE}/guides/"
cards = "\n".join(
    f"""<li>
  <a href="/guides/{g["slug"]}/">
    <h2>{esc(g["h1"])}</h2>
    <p>{esc(g["short"])}</p>
  </a>
</li>"""
    for g in guides
)
jsonld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Name change guides",
    "url": url,
    "publisher": ORG,
}
listing = f"""<h1>Name change guides</h1>
<p class="lead">
  Plain-English guides to changing your name in the UK, checked against GOV.UK.
</p>
<ul class="guide-cards">
{cards}
</ul>"""
page = (
    head(
        "Name change guides",
        "Plain-English guides to changing your name in the UK: after marriage, after divorce, by deed poll, and who to tell.",
        url,
        "website",
        jsonld,
    )
    + sprite
    + "\n"
    + header()
    + """
    <main id="main" class="page">
      <div class="container narrow">
"""
    + indent(listing, 8)
    + """
      </div>
    </main>

"""
    + tail()
)
(SITE / "guides" / "index.html").write_text(page)
print("wrote guides/index.html")

# Tool pages. Each lives in _pages/<slug>.html, with its title and description at the top and the
# page itself below, and is published at /<slug>/ with its own /assets/<slug>.css and .js.
PAGES = ["deed-poll"]

for slug in PAGES:
    text = (SITE / "_pages" / f"{slug}.html").read_text()
    _, front, body = text.split("---\n", 2)
    meta = dict(line.split(": ", 1) for line in front.strip().splitlines())
    url = f"{BASE}/{slug}/"
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": meta["h1"],
            "description": meta["description"],
            "url": url,
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "Any",
            "browserRequirements": "Requires JavaScript",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "GBP"},
            "publisher": ORG,
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": meta["h1"], "item": url},
            ],
        },
    ]
    page = (
        head(
            meta["title"],
            meta["description"],
            url,
            "website",
            jsonld,
            extra=f'    <link rel="stylesheet" href="/assets/{slug}.css" />\n',
        )
        + sprite
        + "\n"
        + header()
        + """
    <main id="main" class="page tool">
      <div class="container">
"""
        + indent(body.strip(), 8)
        + """
      </div>
    </main>

"""
        + tail(extra=f'    <script src="/assets/{slug}.js"></script>\n')
    )
    out = SITE / slug / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page)
    print("wrote", out.relative_to(SITE))
