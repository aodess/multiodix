#!/usr/bin/env python3
"""Builds the site's font files in public/fonts/ (run by hand when fonts or languages change).

Why our own files instead of ready-made npm packages: the packages split every font into
"latin", "cyrillic"... pieces. A Russian heading then needs two files (letters in one, spaces and
Latin words in the other), they arrive at different moments and the text visibly jumps twice.
Here every language group gets ONE file per font, cut to the weights the site uses, so the page
preloads it and the text appears once, already in its final shape.

Sources: the original fonts from https://github.com/google/fonts (all under the SIL Open Font License):
  ofl/sciencegothic/ScienceGothic[CTRS,slnt,wdth,wght].ttf -> ScienceGothic.ttf
  ofl/manrope/Manrope[wght].ttf                            -> Manrope.ttf      (text, since 19.12.2026)
  ofl/jetbrainsmono/JetBrainsMono[wght].ttf                -> JetBrainsMono.ttf (technology names in the hero)
  ofl/ibmplexsanshebrew/IBMPlexSansHebrew-{Regular,SemiBold,Bold}.ttf -> PlexHebrew-{400,600,700}.ttf
  ofl/vazirmatn/Vazirmatn[wght].ttf                        -> Vazirmatn.ttf
  ofl/anekdevanagari/AnekDevanagari[wdth,wght].ttf         -> AnekDevanagari.ttf
  ofl/chakrapetch/ChakraPetch-{SemiBold,Bold}.ttf          -> ChakraPetch-{600,700}.ttf

Usage:  pip install fonttools brotli;  python3 scripts/build-fonts.py <folder with the .ttf files>
It also writes src/lib/font-ranges.json (which characters each mixed-page file covers).
After changing a file, raise VERSION here and in src/lib/fonts.ts (browsers cache fonts by name).
"""
import io, json, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.subset import Subsetter, Options

VERSION = "v2"
SRC = sys.argv[1] if len(sys.argv) > 1 else "fontsrc"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "fonts")


def R(*parts):
    """Code points from ranges like (0x20, 0x7E) and single values."""
    out = set()
    for p in parts:
        out.update(range(p[0], p[1] + 1) if isinstance(p, tuple) else [p])
    return out


ASCII = R((0x20, 0x7E))
PUNCT = R(0xA0, 0xA9, 0xAB, 0xAE, 0xB0, 0xB7, 0xBB, (0x2010, 0x2015), (0x2018, 0x201E), 0x2020, 0x2022, 0x2026,
          0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x20AC, 0x20AA, 0x20B4, 0x20BD, 0x2116, 0x2122,
          (0x2190, 0x2193), 0x2212)
LATIN = ASCII | PUNCT | R((0xA0, 0xFF), 0x131, 0x152, 0x153, 0x2C6, 0x2DA, 0x2DC)
LATIN_EXT = R((0x100, 0x24F), 0x259, (0x300, 0x303), 0x309, 0x323, 0x329, (0x1E00, 0x1EFF), 0x20AB)
CYRILLIC = ASCII | PUNCT | R((0x400, 0x45F), 0x490, 0x491, (0x4B0, 0x4B1))
GREEK = ASCII | PUNCT | R((0x370, 0x3FF))
HEBREW = R((0x590, 0x5FF), (0x200C, 0x2010), 0x20AA, 0x25CC, (0xFB1D, 0xFB4F))
ARABIC = R((0x600, 0x6FF), (0x750, 0x77F), (0x8A0, 0x8FF), (0x200C, 0x200E), (0xFB50, 0xFDFF), (0xFE70, 0xFEFC))
DEVANAGARI = R((0x900, 0x97F), (0x1CD0, 0x1CF9), 0x200C, 0x200D, 0x20B9, 0x25CC, (0xA8E0, 0xA8FF))
THAI = R((0xE01, 0xE5B), 0x200C, 0x200D, 0x25CC)

# name -> (source file, axes to pin or limit, characters)
DISPLAY = {"wght": (600, 800), "wdth": 100, "slnt": 0, "CTRS": 0}      # Science Gothic: headings and buttons
TEXT = {"wght": (400, 800)}                                             # Manrope: body text
MONO = {"wght": 400}                                                    # JetBrains Mono: technology names
JOBS = {
    "display-latin": ("ScienceGothic.ttf", DISPLAY, LATIN),
    "display-latin-ext": ("ScienceGothic.ttf", DISPLAY, LATIN | LATIN_EXT),
    "display-cyrillic": ("ScienceGothic.ttf", DISPLAY, CYRILLIC),
    "text-latin": ("Manrope.ttf", TEXT, LATIN),
    "text-latin-ext": ("Manrope.ttf", TEXT, LATIN | LATIN_EXT),
    "text-cyrillic": ("Manrope.ttf", TEXT, CYRILLIC),
    "text-greek": ("Manrope.ttf", TEXT, GREEK),
    "mono-latin": ("JetBrainsMono.ttf", MONO, ASCII),
    "hebrew-400": ("PlexHebrew-400.ttf", None, HEBREW),
    "hebrew-600": ("PlexHebrew-600.ttf", None, HEBREW),
    "hebrew-700": ("PlexHebrew-700.ttf", None, HEBREW),
    "arabic": ("Vazirmatn.ttf", {"wght": (400, 800)}, ARABIC),
    "devanagari": ("AnekDevanagari.ttf", {"wght": (400, 800), "wdth": 100}, DEVANAGARI),
    "thai-600": ("ChakraPetch-600.ttf", None, THAI),
    "thai-700": ("ChakraPetch-700.ttf", None, THAI),
}


def build(name, source, axes, chars):
    font = TTFont(os.path.join(SRC, source))
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
        buf = io.BytesIO()          # save and reopen: the subsetter needs the tables in their final form
        font.save(buf)
        buf.seek(0)
        font = TTFont(buf)
    opts = Options()
    opts.name_IDs = [1, 2, 4, 6]
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    sub = Subsetter(opts)
    sub.populate(unicodes=sorted(chars))
    sub.subset(font)
    font.flavor = "woff2"
    path = os.path.join(OUT, f"{name}-{VERSION}.woff2")
    font.save(path)
    return os.path.getsize(path), set(font.getBestCmap())


def unicode_range(codes):
    """{0x41, 0x42, 0x43, 0x50} -> 'U+0041-0043,U+0050'"""
    out, codes = [], sorted(codes)
    start = prev = codes[0]
    for c in codes[1:] + [None]:
        if c is not None and c == prev + 1:
            prev = c
            continue
        out.append(f"U+{start:04X}" if start == prev else f"U+{start:04X}-{prev:04X}")
        start = prev = c
    return ",".join(out)


def advance_ratio(font_path, axes, ref_path, sample):
    """How much wider our font sets a sample text than the reference system font (for size-adjust)."""
    def width(path, ax):
        f = TTFont(path)
        if ax and "fvar" in f:
            f = instancer.instantiateVariableFont(f, ax)
        cmap, hmtx, upm = f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm
        return sum(hmtx[cmap[ord(c)]][0] for c in sample if ord(c) in cmap) / upm
    return width(font_path, axes) / width(ref_path, None)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    total = 0
    ranges = {}
    for name, (source, axes, chars) in JOBS.items():
        size, covered = build(name, source, axes, chars)
        total += size
        print(f"{name:20s} {size / 1024:6.1f} KB")
        # Exact coverage for the pages that mix Latin and Cyrillic (policy pages): the browser then
        # fetches a file only when the page really has characters from it.
        if name.endswith("-latin"):
            ranges[name] = unicode_range(covered)
        if name.endswith("-cyrillic"):
            ranges[name] = unicode_range({c for c in covered if 0x400 <= c <= 0x52F or c == 0x2116})
    print(f"{'all files':20s} {total / 1024:6.1f} KB")
    with open(os.path.join(OUT, "..", "..", "src", "lib", "font-ranges.json"), "w") as f:
        json.dump(ranges, f, indent=2)
        f.write("\n")
    ref = "/usr/share/fonts/truetype/liberation/LiberationSans-{}.ttf"   # same widths as Arial
    if os.path.exists(ref.format("Bold")):
        ru = "Приложения для всех платформ Наши проекты лендинги Контакты Как мы создаём команда разработчиков перевод речи в реальном времени "
        en = "Apps for every platform Our projects landing pages Contact How we build a team of developers real-time speech translation "
        pin = lambda base, w: {**{k: v for k, v in base.items() if k != "wght"}, "wght": w}
        for label, sample in (("latin", en), ("cyrillic", ru)):
            d = advance_ratio(os.path.join(SRC, "ScienceGothic.ttf"), pin(DISPLAY, 700), ref.format("Bold"), sample)
            t = advance_ratio(os.path.join(SRC, "Manrope.ttf"), pin(TEXT, 400), ref.format("Regular"), sample)
            print(f"size-adjust {label}: display {d * 100:.1f}%  text {t * 100:.1f}%")
