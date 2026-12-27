"""Rebuild sitemap.xml from the site's HTML pages.

Run from the repository root after adding, renaming or editing a page:

    python tools/build_sitemap.py

Every .html page is listed at its canonical URL, except pages marked
noindex, pages without a canonical link, and anything under tools/.
lastmod is the date of the page's last git commit (today if uncommitted).
"""
import datetime
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_DIRS = {"tools", ".git", "node_modules"}


def last_modified(path):
    try:
        out = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", str(path)],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        dirty = subprocess.run(
            ["git", "status", "--porcelain", "--", str(path)],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        if out and not dirty:
            return out
    except (OSError, subprocess.CalledProcessError):
        pass
    return datetime.date.today().isoformat()


def pages():
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT)
        if SKIP_DIRS & set(rel.parts) or rel.name == "404.html":
            continue
        html = path.read_text(encoding="utf-8")
        if re.search(r'<meta\s+name="robots"\s+content="[^"]*noindex', html, re.I):
            continue
        canon = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', html, re.I)
        if not canon:
            print(f"skipped {rel}: no canonical link")
            continue
        yield canon.group(1), last_modified(rel)


def main():
    entries = sorted(set(pages()), key=lambda e: (e[0].count("/"), e[0]))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, mod in entries:
        lines.append(f"  <url><loc>{url}</loc><lastmod>{mod}</lastmod></url>")
    lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"sitemap.xml: {len(entries)} pages")
    for url, mod in entries:
        print(f"  {mod}  {url}")


if __name__ == "__main__":
    main()
