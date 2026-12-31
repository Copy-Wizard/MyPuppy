#!/usr/bin/env python3
"""Builds the puppy training guides from tools/guides/*.html into /<slug>/index.html.

Each source file starts with a JSON block in <!--meta ... -->, then the article body.
The body may contain <!--faq--> followed by <h3>question</h3><p>answer</p> pairs.

The builder adds the internal-linking blocks that every guide shares:
breadcrumbs, a table of contents, a mid-article and end CTA, "related guides",
a footer listing every guide, Article/Breadcrumb/FAQ schema, and sitemap.xml.
It also writes tools/keyword-map.csv: every keyword, the page (and section) that
targets it, and which pages link there.
"""
import csv, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "guides"
SITE = "https://trymypuppy.com"
HUB = "guides"
HOME_KW = ["puppy training program"]


def og_image(p):
    """Social card made by tools/make_og_images.js, or the shared cover if it is missing."""
    if (ROOT / "assets" / "og" / (p["slug"] + ".png")).exists():
        return SITE + "/assets/og/" + p["slug"] + ".png"
    return SITE + "/assets/gumroad-cover.png"

def load(files=None):
    pages = {}
    for f in (files or sorted(SRC.glob("*.html"))):
        raw = f.read_text()
        m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", raw, re.S)
        if not m:
            sys.exit(f"{f.name}: missing meta block")
        meta = json.loads(m.group(1))
        body = raw[m.end():].strip()
        faq = []
        if "<!--faq-->" in body:
            body, faq_raw = body.split("<!--faq-->", 1)
            faq = re.findall(r"<h3>(.*?)</h3>\s*<p>(.*?)</p>", faq_raw, re.S)
        meta["body"], meta["faq"] = body.strip(), faq
        meta["url"] = f"/{meta['slug']}/"
        pages[meta["slug"]] = meta
    return pages

def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s)

def toc(body):
    items = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
    return "".join(f'<li><a href="#{i}">{strip_tags(t)}</a></li>' for i, t in items)

def words(body):
    return len(strip_tags(body).split())

# The gremlin in the app that matches each guide, for the "practise this" links.
GREMLIN = {"stop-puppy-biting": ("shark", "Tame the Land Shark", "Biting has a name: the Land Shark. Play a one-minute round with your puppy and a toy, and the app keeps the timing."),
           "potty-training-puppy": ("puddle", "Start the potty clock", "MyPuppy's potty clock counts down to the next trip, based on your puppy's age, and gets longer as accidents stop."),
           "crate-training-puppy": ("escape", "Start with 5 calm seconds", "MyPuppy times your crate practice, tells you when to open the door, and picks the next step for you."),
           "puppy-crying-at-night": ("howler", "Start tonight's routine", "MyPuppy walks you through five calm steps at bedtime and tracks how often your puppy wakes you."),
           "puppy-behavior-problems": (None, "Pick your gremlin", "MyPuppy turns each of these habits into a gremlin you tame with your puppy, one short round a day.")}
ANY = (None, "Play a round free", "MyPuppy turns puppy training into short, playful rounds for biting, potty, crate time and more. A few minutes a day.")

def cta_mid(slug):
    g, label, text = GREMLIN.get(slug, ANY)
    href = "/app/" + (f"?g={g}" if g else "")
    return f"""<aside class="cta-box">
  <div><p class="cta-k">Practise it with your puppy</p>
  <p class="cta-t">{text}</p></div>
  <div class="cta-b"><a class="btn btn-forest" href="{href}">{label}</a><a class="link" href="/#how">See how it works</a></div>
</aside>"""

def insert_mid_cta(body, slug):
    hs = [m.start() for m in re.finditer(r"<h2 ", body)]
    if len(hs) < 3:
        return body + cta_mid(slug)
    return body[: hs[2]] + cta_mid(slug) + "\n" + body[hs[2]:]

def render(p, pages, order):
    title = p["title"]
    desc = p["description"]
    canon = SITE + p["url"]
    is_hub = p["slug"] == HUB
    crumbs = [("Home", "/")]
    is_about = p.get("kind") == "about"
    if not is_hub and not is_about:
        crumbs.append(("Puppy training guide", f"/{HUB}/"))
    crumbs.append((p["crumb"], p["url"]))
    crumb_html = " <span>›</span> ".join(
        f'<a href="{u}">{html.escape(n)}</a>' if i < len(crumbs) - 1 else f'<span aria-current="page">{html.escape(n)}</span>'
        for i, (n, u) in enumerate(crumbs))
    related = "".join(
        f'<a class="rel" href="{pages[s]["url"]}"><span class="rel-k">{html.escape(pages[s]["eyebrow"])}</span>'
        f'<b>{html.escape(pages[s]["card"])}</b><span>{html.escape(pages[s]["blurb"])}</span></a>'
        for s in p["related"])
    faq_html = ""
    if p["faq"]:
        faq_html = '<section class="g-faq" id="faq"><h2>Questions owners ask</h2>' + "".join(
            f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in p["faq"]) + "</section>"
    footer_links = "".join(f'<li><a href="{pages[s]["url"]}">{html.escape(pages[s]["card"])}</a></li>' for s in order)
    ld = [
        {"@context": "https://schema.org", "@type": "Article", "headline": p["h1"], "description": desc,
         "mainEntityOfPage": canon, "datePublished": p["updated"], "dateModified": p["updated"],
         "author": {"@type": "Organization", "@id": SITE + "/#organization", "name": "MyPuppy", "url": SITE + "/about/"},
         "publisher": {"@type": "Organization", "@id": SITE + "/#organization", "name": "MyPuppy", "url": SITE + "/", "publishingPrinciples": SITE + "/about/#standards", "logo": {"@type": "ImageObject", "url": SITE + "/assets/icon-512.png", "width": 512, "height": 512}},
         "image": {"@type": "ImageObject", "url": og_image(p), "width": 1200, "height": 630}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(crumbs)]},
    ]
    if p["faq"]:
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": strip_tags(q), "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in p["faq"]]})
    sources_html = ""
    if is_about:
        ld[0] = {"@context": "https://schema.org", "@type": "AboutPage", "name": p["h1"], "description": desc, "url": canon,
                 "dateModified": p["updated"], "about": {"@id": SITE + "/#organization"},
                 "publisher": {"@type": "Organization", "@id": SITE + "/#organization", "name": "MyPuppy", "url": SITE + "/"}}
    if p.get("sources"):
        sources_html = ('<section class="g-sources" id="sources"><h2>Sources and further reading</h2><ul>' + "".join(
            f'<li><a href="{html.escape(u)}" rel="noopener">{html.escape(n)}</a></li>' for n, u in p["sources"]) + "</ul></section>")
        ld[0]["citation"] = [{"@type": "CreativeWork", "name": n, "url": u} for n, u in p["sources"]]
    ld_html = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    mins = max(3, round(words(p["body"]) / 230))
    body = p["body"] if is_about else insert_mid_cta(p["body"], p["slug"])
    hub_list = ""
    import datetime
    upd = datetime.date.fromisoformat(p["updated"]).strftime("%b %-d, %Y")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{canon}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="MyPuppy">
<meta property="og:url" content="{canon}">
<meta property="og:title" content="{html.escape(p['h1'])}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{og_image(p)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{html.escape(p['h1'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{og_image(p)}">
<meta name="theme-color" content="#0C3B30">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/guide.css">
<script type="speculationrules">{{"prefetch":[{{"where":{{"and":[{{"href_matches":"/*"}},{{"not":{{"href_matches":"/app/*"}}}}]}},"eagerness":"moderate"}}]}}</script>
{ld_html}
</head>
<body>
<nav class="top" aria-label="Main"><div class="in">
  <a class="brand" href="/"><img src="/assets/icon.svg" alt="" width="30" height="30">MyPuppy</a>
  <div class="links"><a href="/{HUB}/">Guides</a><a href="/#gremlins">The gremlins</a><a href="/#pricing">Pricing</a></div>
  <a class="btn btn-ball sm" href="/app/">Start free</a>
</div></nav>
<header class="g-hero"><div class="in">
  <nav class="crumbs" aria-label="Breadcrumb">{crumb_html}</nav>
  <p class="eyebrow">{html.escape(p['eyebrow'])}</p>
  <h1>{p['h1']}</h1>
  <p class="g-lede">{p['lede']}</p>
  <p class="g-meta">{'Updated' if is_about else 'By <a href="/about/">the MyPuppy team</a> · Updated'} <time datetime="{p['updated']}">{upd}</time>{'' if is_about else f' · {mins} min read · <a href="/about/#methods">Reward-based methods only</a>'}</p>
</div></header>
<div class="in g-wrap">
  <aside class="g-side">
    <div class="toc"><p class="toc-h">On this page</p><ol>{toc(p['body'])}{'<li><a href="#faq">Questions owners ask</a></li>' if p['faq'] else ''}</ol></div>
    <div class="side-cta"><p><b>Tame it, a few minutes a day.</b> Short training rounds to play with your puppy.</p><a class="btn btn-ball" href="/app/">Play a round free</a></div>
  </aside>
  <main class="g-main">
    <article class="g-body">
{body}
    </article>
    {faq_html}
    {sources_html}
    {hub_list}
    <section class="g-related"><h2>Keep reading</h2><div class="rels">{related}</div></section>
  </main>
</div>
<section class="g-end"><div class="in">
  <div><h2>Reading done. Now play a round.</h2><p>MyPuppy turns these methods into short training rounds you play with your puppy. The first round needs no account. 3 training days are free, then it's $29 once.</p></div>
  <div class="cta-row"><a class="btn btn-ball" href="/app/">Play a round free</a><a class="btn btn-ghost" href="/#pricing">See pricing</a></div>
</div></section>
<footer class="g-foot"><div class="in">
  <div><a class="brand" href="/"><img src="/assets/icon.svg" alt="" width="26" height="26">MyPuppy</a><p>A puppy training program in short, playful rounds. Tame the biting, the puddles and the 3am crying.</p><p class="vet">General training guidance. It does not replace your vet or a certified trainer.</p></div>
  <div><p class="fh">Puppy training guides</p><ul>{footer_links}</ul></div>
  <div><p class="fh">MyPuppy</p><ul><li><a href="/">Puppy training program</a></li><li><a href="/#pricing">Pricing</a></li><li><a href="/#faq">FAQ</a></li><li><a href="/about/">About MyPuppy</a></li><li><a href="/#terms">Terms, refunds and privacy</a></li><li><a href="/app/">Sign in</a></li></ul></div>
</div></footer>
<script src="/assets/track.js" defer></script>
</body>
</html>
"""

def to_text(h):
    """Rough HTML to Markdown for llms-full.txt."""
    h = re.sub(r"<aside.*?</aside>", "", h, flags=re.S)
    h = re.sub(r"<h2[^>]*>(.*?)</h2>", lambda m: "\n## " + strip_tags(m.group(1)) + "\n", h, flags=re.S)
    h = re.sub(r"<h3[^>]*>(.*?)</h3>", lambda m: "\n### " + strip_tags(m.group(1)) + "\n", h, flags=re.S)
    h = re.sub(r"<tr>(.*?)</tr>", lambda m: "| " + " | ".join(strip_tags(c).strip() for c in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", m.group(1), re.S)) + " |\n", h, flags=re.S)
    h = re.sub(r"<li>(.*?)</li>", lambda m: "- " + m.group(1).strip() + "\n", h, flags=re.S)
    h = re.sub(r'<a href="(/[^"]*)"[^>]*>(.*?)</a>', lambda m: f"{m.group(2)} ({SITE}{m.group(1)})", h, flags=re.S)
    h = re.sub(r"</p>|<br ?/?>", "\n", h)
    t = html.unescape(strip_tags(h))
    return re.sub(r"\n{3,}", "\n\n", "\n".join(l.strip() for l in t.splitlines())).strip()

def write_llms_full(pages, order):
    out = ["# MyPuppy puppy training guides (full text)", "",
           "> Free, reward-based puppy training guides from MyPuppy (https://trymypuppy.com/). "
           "General guidance only; it does not replace your vet or a qualified trainer.", ""]
    for s in order:
        p = pages[s]
        out += [f"# {strip_tags(p['h1'])}", f"URL: {SITE}{p['url']}", f"Updated: {p['updated']}", "", to_text(p["body"]), ""]
        if p["faq"]:
            out.append("## Questions owners ask")
            for q, a in p["faq"]:
                out += [f"### {strip_tags(q)}", to_text(a), ""]
        out.append("")
    (ROOT / "llms-full.txt").write_text("\n".join(out).strip() + "\n")

def main():
    pages = load()
    order = [HUB] + [s for s in sorted(pages, key=lambda s: pages[s].get("order", 99)) if s != HUB]
    for s in order:
        p = pages[s]
        for r in p["related"]:
            if r not in pages:
                sys.exit(f"{s}: related page {r} not found")
        out = ROOT / s / "index.html"
        out.parent.mkdir(exist_ok=True)
        out.write_text(render(p, pages, order))
    about = load([ROOT / "tools" / "about.html"])["about"]
    (ROOT / "about").mkdir(exist_ok=True)
    (ROOT / "about" / "index.html").write_text(render(about, pages, order))
    write_llms_full(pages, order)
    # sitemap
    dated = {**pages, "about": about}
    urls = [SITE + "/"] + [SITE + pages[s]["url"] for s in order] + [SITE + "/about/"]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc><lastmod>{dated.get(u[len(SITE)+1:-1], {}).get('updated', '2026-11-30')}</lastmod></url>\n" for u in urls)
        + "</urlset>\n")
    # keyword map with inbound links
    built = {"/": (ROOT / "index.html").read_text()}
    for s in order:
        built[pages[s]["url"]] = (ROOT / s / "index.html").read_text()
    def inbound(target):
        path, _, frag = target.partition("#")
        out = []
        for src, h in built.items():
            if src == path:
                continue
            hrefs = re.findall(r'href="([^"]+)"', h)
            hit = [x for x in hrefs if x == target or (not frag and x.split("#")[0] == path)]
            if hit:
                out.append(src)
        return out
    def body_of(h):
        a = re.search(r'<article class="g-body">(.*?)</article>\s*(<section class="g-faq".*?</section>)?', h, re.S)
        if a: return a.group(0)
        g = re.search(r'<section[^>]*id="guides"[^>]*>(.*?)</section>', h, re.S)
        return g.group(1) if g else ""
    def contextual(target):
        path, _, frag = target.partition("#")
        out = []
        for src, h in built.items():
            if src == path: continue
            for x in re.findall(r'href="([^"]+)"', body_of(h)):
                if x == target or (not frag and x.split("#")[0] == path):
                    out.append(src); break
        return out
    rows = []
    for kw in HOME_KW:
        src = contextual("/")
        rows.append([kw, "Homepage (product)", SITE + "/", "primary", len(src), len(inbound("/")), " ".join(src)])
    for s in order:
        p = pages[s]
        for kw, sec in p["keywords"].items():
            target = p["url"] + (f"#{sec}" if sec else "")
            src = contextual(target)
            rows.append([kw, p["cluster"], SITE + target, "primary" if kw == p["primary"] else ("section" if sec else "secondary"), len(src), len(inbound(target)), " ".join(src)])
    with open(ROOT / "tools" / "keyword-map.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["keyword", "cluster", "target_url", "role", "contextual_links_in", "all_links_in", "contextual_links_from"])
        w.writerows(rows)
    print(f"built {len(order)} guides, {len(rows)} keywords mapped")

if __name__ == "__main__":
    main()
