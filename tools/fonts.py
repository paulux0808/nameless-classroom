#!/usr/bin/env python3
"""Cut the two open fonts down to the characters the game actually shows."""
import pathlib
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ROOT / "node_modules/@fontsource"
SOURCES = {
    "batang-400": ("gowun-batang", "400"),
    "batang-700": ("gowun-batang", "700"),
    "dodum-400": ("gowun-dodum", "400"),
}


def used_text() -> set[str]:
    chars: set[str] = set(chr(c) for c in range(0x20, 0x7F))
    chars.update("·—–…‘’“”▲▼×‹›")
    part = ROOT / "src" / (sys.argv[1] if len(sys.argv) > 1 else "p1")
    sources = [*(ROOT / "src/common").glob("*.js"), *part.rglob("*.js"), *part.rglob("*.mjs"), *part.glob("*.json"),
               *(ROOT / "web").glob("*.html"), *(ROOT / "web").glob("*.css")]
    for path in sources:
        chars.update(path.read_text(encoding="utf-8"))
    return {c for c in chars if c.isprintable()}


def is_hangul(ch: str) -> bool:
    c = ord(ch)
    return 0x1100 <= c <= 0x11FF or 0x3130 <= c <= 0x318F or 0xAC00 <= c <= 0xD7AF


def main() -> int:
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    chars = used_text()
    parts = {
        "ko": "".join(sorted(c for c in chars if is_hangul(c))),
        "latin": "".join(sorted(c for c in chars if not is_hangul(c))),
    }
    total = 0
    for name, (family, weight) in SOURCES.items():
        for part, text in parts.items():
            source = FILES / family / "files" / f"{family}-{'korean' if part == 'ko' else 'latin'}-{weight if family == 'gowun-batang' else '400'}-normal.woff2"
            if not source.exists():
                print(f"fonts: missing {source}", file=sys.stderr)
                return 1
            options = subset.Options()
            options.flavor = "woff2"
            options.layout_features = ["*"]
            font = subset.load_font(str(source), options)
            subsetter = subset.Subsetter(options)
            subsetter.populate(text=text)
            subsetter.subset(font)
            target = out / f"{name}-{part}.woff2"
            subset.save_font(font, str(target), options)
            total += target.stat().st_size
    for family in ("gowun-batang", "gowun-dodum"):
        (out / f"LICENSE-{family}.txt").write_bytes((FILES / family / "LICENSE").read_bytes())
    print(f"fonts: {len(parts['ko'])} hangul + {len(parts['latin'])} other glyphs, {total // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
