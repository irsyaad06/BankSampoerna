#!/usr/bin/env python3
"""Collect public bank content, never forms/logins. Python standard library only."""
import argparse
from dataclasses import dataclass, field
from datetime import datetime, timezone
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.banksampoerna.com"
HOSTS = {"banksampoerna.com", "www.banksampoerna.com"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
SKIP = {"script", "style", "noscript", "header", "footer", "nav", "form", "button", "select", "svg"}
BLOCK = {"p", "ul", "ol", "table", "h1", "h2", "h3", "h4", "h5", "h6"}


def clean(text):
    return re.sub(r"\s+", " ", text).strip()


@dataclass
class Node:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()

    def text(self, exclude=frozenset()):
        if self.tag in SKIP or self.tag in exclude:
            return ""
        return clean(" ".join(child.text(exclude) if isinstance(child, Node) else child for child in self.children))


class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("document")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, dict(attrs))
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                self.stack = self.stack[:index]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def url_for(href, base=BASE):
    if not href or href.startswith(("#", "javascript:", "data:")):
        return None
    url = urlsplit(urljoin(base, href))
    if url.scheme not in {"http", "https"}:
        return None
    host = url.hostname or ""
    if host in HOSTS:
        return BASE + (url.path.rstrip("/") or "/") + (f"?{url.query}" if url.query else "")
    return urlunsplit((url.scheme, url.netloc, url.path, url.query, ""))


def page_path(url):
    parts = urlsplit(url)
    if parts.hostname not in HOSTS or parts.query:
        return None
    path = parts.path.rstrip("/") or "/"
    if re.search(r"\.(pdf|docx?|xlsx?|zip|jpe?g|png|webp|svg|mp4)$", path, re.I):
        return None
    if path.startswith(("/backend", "/setting", "/uploads", "/assets", "/search")) or path.endswith("/register"):
        return None
    return path


def extract(html, url):
    document = Document()
    document.feed(html)
    nodes = list(document.root.walk())
    title = next((node.text() for node in nodes if "title-detail" in node.attrs.get("class", "").split()), "")
    if not title:
        title = next((node.text().split(" - Bank")[0] for node in nodes if node.tag == "title"), "")
    scope = next((node for node in nodes if node.attrs.get("id") == "page"), None)
    if scope is None:
        scope = next((node for node in nodes if node.tag == "main"), None)
    if scope is None:
        scope = next((node for node in nodes if node.tag == "body"), document.root)
    blocks = []

    def visit(node):
        if node.tag in SKIP or node.attrs.get("id") in {"menu-mobile", "banner", "contact-footer"}:
            return
        classes = node.attrs.get("class", "").split()
        if any(name in classes for name in ("title-page", "breadcrumb", "pagination")):
            return
        if node.tag in {"h1", "h2", "h3", "h4", "h5", "h6"}:
            text = node.text()
            if text and text != title:
                blocks.append({"type": "heading", "text": text})
            return
        if node.tag == "table":
            rows = []
            for row in node.walk():
                if row.tag == "tr":
                    cells = [cell for cell in row.children if isinstance(cell, Node) and cell.tag in {"td", "th"}]
                    if cells:
                        rows.append([{"text": cell.text(), "header": cell.tag == "th", "colSpan": max(1, int(cell.attrs.get("colspan", "1") or 1)), "rowSpan": max(1, int(cell.attrs.get("rowspan", "1") or 1))} for cell in cells])
            if rows:
                blocks.append({"type": "table", "rows": rows})
            return
        if node.tag in {"ul", "ol"}:
            items = [child.text(frozenset({"table", "ul", "ol"})) for child in node.children if isinstance(child, Node) and child.tag == "li"]
            items = [item for item in items if item]
            if items:
                blocks.append({"type": "list", "ordered": node.tag == "ol", "items": items})
            for child in node.children:
                if isinstance(child, Node):
                    for nested in child.children:
                        if isinstance(nested, Node) and nested.tag in {"table", "ul", "ol"}:
                            visit(nested)
            return
        if node.tag == "p" and not any(child.tag in BLOCK - {"p"} for child in node.walk() if child is not node):
            text = node.text()
            if text:
                blocks.append({"type": "paragraph", "text": text})
            return
        if node.tag in {"div", "address"} and not any(child.tag in BLOCK or child.tag == "div" for child in node.walk() if child is not node):
            text = node.text()
            if text:
                blocks.append({"type": "paragraph", "text": text})
            return
        for child in node.children:
            if isinstance(child, Node):
                visit(child)

    visit(scope)
    # Remove consecutive duplicates from responsive mobile/desktop source variants.
    unique_blocks = []
    for block in blocks:
        if not unique_blocks or block != unique_blocks[-1]:
            unique_blocks.append(block)
    links, images, documents = {}, {}, {}
    for node in scope.walk():
        if node.tag == "a":
            href = url_for(node.attrs.get("href"), url)
            if href:
                label = node.text() or urlsplit(href).path.split("/")[-1]
                links[href] = {"label": label, "href": href}
                if re.search(r"\.(pdf|docx?|xlsx?)(?:\?|$)", href, re.I):
                    documents[href] = {"label": label, "url": href}
        if node.tag == "img":
            src = url_for(node.attrs.get("data-src") or node.attrs.get("src"), url)
            if src and not any(word in src.lower() for word in ("back-arrow", "/icon/", "/logo", "search.svg", "/home.svg")):
                images[src] = {"url": src, "alt": clean(node.attrs.get("alt", ""))}
        for background in re.findall(r"url\(['\"]?([^)'\"\s]+)", node.attrs.get("style", "")):
            src = url_for(background, url)
            if src:
                images[src] = {"url": src, "alt": ""}
    return {"title": title, "blocks": unique_blocks, "links": list(links.values()), "images": list(images.values()), "documents": list(documents.values())}


class Fetcher:
    def __init__(self):
        self.last_request = 0
        self.delay = 3.0

    def get(self, url):
        time.sleep(max(0, self.delay - (time.monotonic() - self.last_request)))
        self.last_request = time.monotonic()
        response = subprocess.run(["curl", "--silent", "--show-error", "--location", "--max-time", "35", "--max-redirs", "4", "--max-filesize", "8000000", "--write-out", "\n%{http_code}\n%{content_type}\n%{url_effective}", url], capture_output=True, check=False)
        if response.returncode:
            raise RuntimeError(response.stderr.decode(errors="replace").strip())
        body, status, content_type, effective = response.stdout.rsplit(b"\n", 3)
        status = int(status)
        if status >= 400:
            raise RuntimeError(f"HTTP {status}")
        if urlsplit(effective.decode()).hostname not in HOSTS:
            raise RuntimeError("Redirect outside the public website; not collected")
        return body.decode("utf-8", errors="replace"), content_type.decode(), status


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-pages", type=int, default=240)
    parser.add_argument("--resume", action="store_true", help="Reuse successful checkpoints from this crawl.")
    args = parser.parse_args()
    cache = ROOT / "content/bank-crawl/pages"
    started = datetime.now(timezone.utc).isoformat()
    fetcher = Fetcher()
    robots_text, _, _ = fetcher.get(BASE + "/robots.txt")
    robots = RobotFileParser()
    robots.parse(robots_text.splitlines())
    fetcher.delay = max(3.0, float(robots.crawl_delay("*") or 3))
    write_json(ROOT / "content/bank-crawl/robots.json", {"url": BASE + "/robots.txt", "fetchedAt": started, "text": robots_text})
    queue = ["/", "/product", "/sampoerna-digital", "/office", "/contact", "/about", "/hubungan-investor", "/news", "/promo"]
    for source in sorted((ROOT / "src/app/data").glob("pages-*.json")):
        queue.extend(page["path"] for page in json.loads(source.read_text()))
    sitemap, _, _ = fetcher.get(BASE + "/sitemap.xml")
    sitemap_urls = [node.text for node in ET.fromstring(sitemap).iter() if node.tag.endswith("}loc") and node.text]
    # Existing routes first, then current internal links. Old news from the sitemap is inventoried, not blindly traversed.
    queue.extend(path for url in sitemap_urls if (path := page_path(url)) and not path.startswith(("/news/", "/kepedulian-sosial/")))
    seen, collected, failed, skipped = set(), {}, [], []
    while queue and len(seen) < args.max_pages:
        path = queue.pop(0)
        if path in seen or page_path(BASE + path) is None:
            continue
        seen.add(path)
        url = BASE + path
        if not robots.can_fetch("*", url):
            skipped.append({"path": path, "reason": "robots.txt"})
            continue
        key = hashlib.sha256(path.encode()).hexdigest()[:20]
        checkpoint = cache / f"{key}.json"
        try:
            if args.resume and checkpoint.exists():
                record = json.loads(checkpoint.read_text())
            else:
                html, content_type, status = fetcher.get(url)
                if "html" not in content_type:
                    raise RuntimeError(f"Not an HTML page: {content_type}")
                record = {"path": path, "sourceUrl": url, "fetchedAt": datetime.now(timezone.utc).isoformat(), "httpStatus": status, **extract(html, url)}
                if not record["title"] or not record["blocks"] and not record["links"]:
                    raise RuntimeError("No usable content extracted")
                write_json(checkpoint, record)
            collected[path] = record
            for link in record["links"]:
                discovered = page_path(link["href"])
                if discovered and discovered not in seen and discovered not in queue:
                    queue.append(discovered)
            print(f"[{len(seen)}/{args.max_pages}] OK {path} ({len(record['blocks'])} blocks)", flush=True)
        except (RuntimeError, ValueError, OSError) as error:
            failed.append({"path": path, "url": url, "error": str(error)})
            print(f"[{len(seen)}/{args.max_pages}] FAILED {path}: {error}", flush=True)
        write_json(ROOT / "content/bank-crawl/progress.json", {"completed": len(collected), "failed": failed, "remaining": len(set(queue) - seen), "updatedAt": datetime.now(timezone.utc).isoformat()})
    documents, images = {}, {}
    for record in collected.values():
        for kind, index in [("documents", documents), ("images", images)]:
            for asset in record[kind]:
                index.setdefault(asset["url"], {**asset, "pages": []})["pages"].append(record["path"])
    summary = {"startedAt": started, "completedAt": datetime.now(timezone.utc).isoformat(), "source": BASE, "crawlDelaySeconds": fetcher.delay, "maxPages": args.max_pages, "pagesCollected": len(collected), "imagesIndexed": len(images), "documentsIndexed": len(documents), "sitemapUrls": len(sitemap_urls), "failed": failed, "skipped": skipped, "pendingPaths": sorted(set(queue) - seen), "notes": ["Public HTML only; no login, form submissions, customer data, or backend endpoints.", "Image and document URLs are indexed; binaries and PDF contents are not downloaded.", "Content is a dated snapshot, not a live promise of rates, promotions, or availability."]}
    write_json(ROOT / "content/bank-crawl/summary.json", summary)
    write_json(ROOT / "content/bank-crawl/assets.json", {"images": list(images.values()), "documents": list(documents.values())})
    write_json(ROOT / "content/bank-crawl/sitemap.json", sitemap_urls)
    write_json(ROOT / "src/app/data/crawled-content.json", list(collected.values()))
    subprocess.run(["python3", str(ROOT / "scripts/export-bank-content.py")], check=True)
    print(json.dumps(summary, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
