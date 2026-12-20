"""
Builds the web-ready parallax layers and portraits in src/assets/layers/
from the Gemini originals in src/assets/. Originals are never modified.

    python scripts/optimize_layers.py

Fixes applied (see PARALLAX_PLAN.md §A1):
  - athens-bg: the cherub + book + reader's arm on the far-left plinth are
    duplicated in the figures layer, so they're inpainted out of the bg.
  - athens/socrates figures: alpha eroded 1px and edge colour pulled toward
    the interior so cut-outs don't halo over a darkened background.
  - diogenes: garbled AI lettering (top) and severed dog (bottom-left) cropped.
  - ascent (stairs): graded darker/warmer with a vignette to sit with the oils.
  - defiance: cropped to the eyes/hair.
  - both parallax scenes: graded darker / desaturated with a burgundy lean so
    they sit in the site's dark palette (figures kept a touch brighter than
    their background for a chiaroscuro spotlight).
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'assets'
OUT = SRC / 'layers'
OUT.mkdir(exist_ok=True)

QUALITY = 88  # moderate compression — keep the paintings crisp


def save(img, name, width=None, quality=QUALITY):
    if width and img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    path = OUT / f'{name}.webp'
    img.save(path, 'WEBP', quality=quality, method=6)
    print(f'{path.name:32} {img.width}x{img.height}  {path.stat().st_size / 1024:7.0f} KB')
    return img


def clean_cutout(img):
    """Erode alpha by 1px and bleed interior colour into the edge pixels."""
    rgba = np.array(img.convert('RGBA'))
    alpha = rgba[..., 3]
    eroded = cv2.erode(alpha, np.ones((3, 3), np.uint8), iterations=1)
    # Replace RGB of semi-transparent edge pixels with a blurred interior colour
    solid = (eroded > 250).astype(np.float32)
    rgb = rgba[..., :3].astype(np.float32)
    num = cv2.GaussianBlur(rgb * solid[..., None], (0, 0), 2)
    den = cv2.GaussianBlur(solid, (0, 0), 2)[..., None]
    interior = np.where(den > 1e-3, num / np.maximum(den, 1e-3), rgb)
    edge = ((eroded > 0) & (eroded < 250))[..., None]
    rgba[..., :3] = np.where(edge, interior, rgb).astype(np.uint8)
    rgba[..., 3] = eroded
    return Image.fromarray(rgba)


def inpaint_region(bg, fg, box, dilate=18):
    """Inpaint bg wherever the figures layer is opaque inside `box`."""
    x0, y0, x1, y1 = box
    bgarr = cv2.cvtColor(np.array(bg.convert('RGB')), cv2.COLOR_RGB2BGR)
    alpha = np.array(fg.getchannel('A'))
    mask = np.zeros(alpha.shape, np.uint8)
    mask[y0:y1, x0:x1] = (alpha[y0:y1, x0:x1] > 0).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((dilate, dilate), np.uint8))
    out = cv2.inpaint(bgarr, mask, 12, cv2.INPAINT_TELEA)
    return Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))


def grade(img, brightness=0.74, saturation=0.72, tint=(61, 16, 26), tint_amount=0.10):
    """Dark, slightly desaturated, burgundy-leaning grade. Alpha is preserved,
    and the same grade is applied to both layers of a pair so they match."""
    alpha = img.getchannel('A') if img.mode == 'RGBA' else None
    rgb = img.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(saturation)
    rgb = ImageEnhance.Brightness(rgb).enhance(brightness)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = Image.blend(rgb, Image.new('RGB', rgb.size, tint), tint_amount)
    if alpha is not None:
        rgb.putalpha(alpha)
    return rgb


def vignette(img, strength=0.55):
    w, h = img.size
    y, x = np.ogrid[:h, :w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    v = 1 - strength * np.clip(d, 0, 1) ** 1.6
    arr = np.array(img.convert('RGB')).astype(np.float32) * v[..., None]
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))


# ── School of Athens (Home hero) ──────────────────────────────
athens_bg = Image.open(SRC / 'Gemini_Generated_Image.jpeg')
athens_fg = Image.open(SRC / 'Gemini_Generated_Image.png')
assert athens_bg.size == athens_fg.size

athens_bg = grade(inpaint_region(athens_bg, athens_fg, (60, 540, 600, 840)), brightness=0.62)
athens_fg = grade(clean_cutout(athens_fg), brightness=0.74)
save(athens_bg, 'athens-bg', 2560)
save(athens_fg, 'athens-figures', 2560)

# Mobile: portrait-ish crop centred on Plato & Aristotle, same box on both
W, H = athens_bg.size
cx, mw = int(W * 0.505), int(H * 0.95)
mbox = (cx - mw // 2, 0, cx + mw // 2, H)
save(athens_bg.crop(mbox), 'athens-bg-mobile', 1200)
save(athens_fg.crop(mbox), 'athens-figures-mobile', 1200)

# ── Death of Socrates (About hero) ────────────────────────────
soc_bg = Image.open(SRC / 'Gemini_Generated_Image (1).jpeg')
soc_fg = Image.open(SRC / 'Gemini_Generated_Image (1).png')
assert soc_bg.size == soc_fg.size
# The cut-out carries an opaque stone block (with three tiny figures) on the
# upper-left stairs that the bg also has; it would double under parallax.
arr = np.array(soc_fg.convert('RGBA'))
arr[556:991, 360:597, 3] = 0
sliver = arr[836:991, 597:640]
sliver[..., 3][sliver[..., :3].max(axis=2) < 125] = 0  # keep Plato's light robe
soc_fg = Image.fromarray(arr)

soc_bg = grade(soc_bg, brightness=0.7)
soc_fg = grade(clean_cutout(soc_fg), brightness=0.8, saturation=0.8)
save(soc_bg, 'socrates-bg', 2438)
save(soc_fg, 'socrates-figures', 2438)

W, H = soc_bg.size
mw = int(H * 0.8)
cx = int(W * 0.56)  # Socrates + cup
mbox = (cx - mw // 2, 0, cx + mw // 2, H)
save(soc_bg.crop(mbox), 'socrates-bg-mobile', 1200)
save(soc_fg.crop(mbox), 'socrates-figures-mobile', 1200)

# ── Portraits ─────────────────────────────────────────────────
save(Image.open(SRC / 'Gemini_Generated_Image (2).jpeg'), 'portrait-astronaut', 1400)
save(Image.open(SRC / 'Gemini_Generated_Image (4).jpeg'), 'portrait-philosopher', 1400)

ascent = Image.open(SRC / 'Gemini_Generated_Image (3).jpeg').convert('RGB')
ascent = ImageEnhance.Color(ascent).enhance(0.7)
ascent = ImageEnhance.Brightness(ascent).enhance(0.78)
warm = Image.new('RGB', ascent.size, (90, 50, 30))
ascent = Image.blend(ascent, warm, 0.12)
save(vignette(ascent, 0.6), 'portrait-ascent', 1400)

defiance = Image.open(SRC / 'Gemini_Generated_Image (6).jpeg')
save(defiance.crop((120, 0, 1790, 1500)), 'portrait-defiance', 1400)

diogenes = Image.open(SRC / 'Gemini_Generated_Image (5).jpeg')
save(diogenes.crop((180, 150, 1790, 2060)), 'portrait-diogenes', 1400)
