#!/usr/bin/env python3
"""Publish successful crawl checkpoints to the prototype without waiting for a crawl."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
records = {}
for checkpoint in sorted((ROOT / "content/bank-crawl/pages").glob("*.json")):
    record = json.loads(checkpoint.read_text())
    if record.get("httpStatus") == 200 and record.get("path") and record.get("sourceUrl"):
        records[record["path"]] = record
if not records:
    raise SystemExit("No successful crawl checkpoints; existing content was not changed.")
aliases, unavailable, usable = [], [], []
home_blocks = records.get("/", {}).get("blocks")
news_blocks = records.get("/news", {}).get("blocks")
home_heading = next((block.get("text") for block in home_blocks or [] if block["type"] == "heading"), None)
for record in records.values():
    path = record["path"]
    if record["title"].lower() in {"page not found", "404", "not found"}:
        unavailable.append({"path": path, "title": "Promosi" if path == "/promo" else record["title"], "reason": "Source returns a soft 404 page."})
    elif path != "/" and home_blocks and (record["blocks"] == home_blocks or record["title"] == records["/"]["title"] and home_heading and any(block.get("text") == home_heading and block["type"] == "heading" for block in record["blocks"])):
        aliases.append({"path": path, "target": "/", "reason": "Source returns homepage content."})
    elif path.startswith("/news/detail/") and news_blocks and record["blocks"] == news_blocks:
        aliases.append({"path": path, "target": "/news", "reason": "Source returns news index instead of an article."})
    elif not record["blocks"] and not record["images"] and not record["documents"]:
        unavailable.append({"path": path, "title": record["title"], "reason": "No detailed text, images, or documents in public source HTML."})
    else:
        usable.append(record)
target = ROOT / "src/app/data/crawled-content.json"
temporary = target.with_suffix(".export.tmp")
temporary.write_text(json.dumps(usable, ensure_ascii=False, indent=2) + "\n")
temporary.replace(target)
quality = {"collected": len(records), "integrated": len(usable), "aliases": aliases, "unavailable": unavailable}
(ROOT / "src/app/data/crawl-quality.json").write_text(json.dumps(quality, ensure_ascii=False, indent=2) + "\n")
(ROOT / "content/bank-crawl/quality.json").write_text(json.dumps(quality, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(quality, ensure_ascii=False, indent=2))
