#!/usr/bin/env python3
"""Checks every keyword in tools/keywords-source.txt is assigned to exactly one page."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
norm = lambda k: re.sub(r"\s+", " ", k.lower().replace("’", "'").replace("-", " ").strip(" ?.")).strip()
lines = (ROOT / "tools/keywords-source.txt").read_text().splitlines()
src, mode = [], None
for i, l in enumerate(lines):
    t = l.strip()
    if not t: mode = None; continue
    if t in ("Keyword", "Search query", "Keyword\tPriority") or t.startswith("Keyword\tEstimated"): mode = "list"; continue
    if t.startswith("Recommended priority list"): mode = "num"; continue
    if t.startswith("- "):
        if ": " not in t: src.append(t[2:])
        continue
    if mode == "num" and re.match(r"\d+\. ", t): src.append(t.split(". ", 1)[1]); continue
    if mode == "list" and not re.match(r"^\d+\.", t) and "\t" in t and t.split("\t")[0] not in ("Website page",): src.append(t.split("\t")[0]); continue
    if mode == "list" and "\t" not in t and not t.startswith(("SEO ", "Source", "KWS", "Closest", "These", "Important", "I found", "Available")): src.append(t)
src = sorted({norm(k) for k in src if len(k) < 80})
assigned = {}
for f in (ROOT / "tools/guides").glob("*.html"):
    meta = json.loads(re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", f.read_text(), re.S).group(1))
    for k in meta["keywords"]:
        assigned.setdefault(norm(k), []).append(meta["slug"])
assigned.setdefault("puppy training program", []).append("home")
missing = [k for k in src if k not in assigned]
dupes = {k: v for k, v in assigned.items() if len(v) > 1}
print(f"{len(src)} source keywords, {len(assigned)} assigned")
print("MISSING:", missing)
print("DUPLICATES:", dupes)
sys.exit(1 if missing or dupes else 0)
