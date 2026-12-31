#!/usr/bin/env python3
"""Build the small, self-hosted text-subset webfonts used by the site.

The site only needs a few hundred distinct Chinese characters. Google Fonts'
`text=` endpoint returns a tiny WOFF2 subset per family instead of the huge
full CJK font. Run this again whenever the on-page copy changes:

    python3 scripts/fetch-fonts.py
"""
from __future__ import annotations

import re
import string
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "assets" / "fonts"
SOURCES = [
    ROOT / "index.html",
    ROOT / "styles.css",
    ROOT / "main.js",
    ROOT / "scripts" / "poster.html",
    ROOT / "scripts" / "og.html",
    ROOT / "scripts" / "icon.html",
]
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
)

ASCII = string.ascii_letters + string.digits + string.punctuation + " "
BODONI = ASCII + "→·—"
FAMILIES = [
    ("Noto Serif SC:wght@500", "noto-serif-sc-500.woff2"),
    ("Noto Serif SC:wght@700", "noto-serif-sc-700.woff2"),
    ("Ma Shan Zheng", "ma-shan-zheng.woff2"),
    ("Bodoni Moda:opsz,wght@96,600", "bodoni-moda-600.woff2"),
]


def collect_chars() -> str:
    chars: set[str] = set(ASCII)
    for path in SOURCES:
        text = path.read_text(encoding="utf-8")
        chars.update(ch for ch in text if ord(ch) > 127)
    return "".join(sorted(chars))


def fetch(url: str, attempts: int = 4) -> bytes:
    last_error: Exception | None = None
    for attempt in range(attempts):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read()
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch {url}: {last_error}")


def main() -> None:
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    all_chars = collect_chars()
    cjk_count = sum(1 for ch in all_chars if ord(ch) > 127)
    print(f"Distinct characters: {len(all_chars)} total, {cjk_count} non-ASCII")
    for family, filename in FAMILIES:
        text = BODONI if filename.startswith("bodoni") else all_chars
        params = urllib.parse.urlencode({"family": family, "text": text})
        css_url = f"https://fonts.googleapis.com/css2?{params}"
        css = fetch(css_url).decode("utf-8")
        urls = re.findall(r"url\((https://[^)]+)\)\s*format\(['\"]woff2['\"]\)", css)
        if not urls:
            raise RuntimeError(f"No WOFF2 URL returned for {family}: {css[:300]}")
        # One family per call with an exact text subset returns a single face.
        data = fetch(urls[0])
        if not data.startswith(b"wOF2"):
            raise RuntimeError(f"Unexpected font payload for {family}: {data[:12]!r}")
        target = FONT_DIR / filename
        target.write_bytes(data)
        print(f"  {filename}: {len(data):,} bytes")
        time.sleep(0.4)


if __name__ == "__main__":
    main()
