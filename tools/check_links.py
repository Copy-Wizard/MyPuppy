#!/usr/bin/env python3
"""Checks every internal link and #section anchor on the site resolves, and that no guide is orphaned."""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
pages = {"/": ROOT / "index.html"}
for d in ROOT.iterdir():
    if d.is_dir() and (d / "index.html").exists() and d.name not in ("app", "tools", "node_modules"):
        pages[f"/{d.name}/"] = d / "index.html"
ids = {u: set(re.findall(r'id="([^"]+)"', f.read_text())) for u, f in pages.items()}
errs, inbound = [], {u: set() for u in pages}
for u, f in pages.items():
    h = f.read_text()
    for href in re.findall(r'href="([^"]+)"', h):
        if href.startswith(("http", "mailto:", "data:")): continue
        if href.startswith("#"):
            if href[1:] and href[1:] not in ids[u]: errs.append(f"{u}: missing anchor {href}")
            continue
        path, _, frag = href.partition("#")
        path = path.partition("?")[0]
        if not path.startswith("/"):
            path = "/" if path in ("", "./") else ("/" + path)
        if path.startswith(("/app/", "/assets/")):
            if not (ROOT / path.lstrip("/")).exists() and not (ROOT / path.lstrip("/") / "index.html").exists(): errs.append(f"{u}: broken {href}")
            continue
        if path not in pages:
            if "." in path.rsplit("/", 1)[-1] and (ROOT / path.lstrip("/")).is_file(): continue  # root file, e.g. /favicon.ico
            errs.append(f"{u}: broken {href}"); continue
        if frag and frag not in ids[path]: errs.append(f"{u}: missing anchor {href}")
        if path != u: inbound[path].add(u)
for u, src in inbound.items():
    if u != "/" and len(src) < 3: errs.append(f"{u}: only {len(src)} linking pages")
print(f"{len(pages)} pages checked")
for u, s in sorted(inbound.items()): print(f"  {u:34} linked from {len(s)} pages")
print("\n".join(errs) if errs else "ALL LINKS OK"); sys.exit(1 if errs else 0)
