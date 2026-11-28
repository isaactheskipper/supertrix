"""Derive the header lockup and favicon from the official Supertrix Events logo.

Source: https://supertrixevents.co.ke/wp-content/uploads/2026/08/supertrixeventslogo.png
The artwork is cropped and uniformly scaled only — colours and proportions untouched.
One-off build helper; output goes to public/brand.
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, '.research', 'raw', 'logo.png')
OUT = os.path.join(ROOT, 'public', 'brand')
os.makedirs(OUT, exist_ok=True)

logo = Image.open(SOURCE).convert('RGBA')


def tight(box):
    crop = logo.crop(box)
    alpha = crop.getchannel('A').getbbox()
    return crop.crop(alpha) if alpha else crop


def scale(im, height):
    width = max(1, round(im.width * height / im.height))
    return im.resize((width, height), Image.LANCZOS)


# The official asset: symbol at the top, main wordmark bar near the bottom.
symbol = tight((0, 0, 308, 235))


def transparent_wordmark(box):
    """Keep the official letterforms, drop the coloured bar baked behind them."""
    crop = logo.crop(box).convert('RGBA')
    pixels = crop.load()
    for y in range(crop.height):
        for x in range(crop.width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            # The bar is saturated magenta; the letterforms are near-white.
            whiteness = max(0.0, min(1.0, (min(r, g, b) - 120) / 115))
            pixels[x, y] = (255, 255, 255, round(a * whiteness))
    alpha_box = crop.getchannel('A').getbbox()
    return crop.crop(alpha_box) if alpha_box else crop


wordmark = transparent_wordmark((0, 258, 308, 291))

# A tighter, legible lockup built only from the genuine artwork.
scale_factor = 2
symbol_h, word_h = 72 * scale_factor, 26 * scale_factor
symbol = scale(symbol, symbol_h)
wordmark = scale(wordmark, word_h)
gap = 12 * scale_factor
canvas = Image.new('RGBA', (symbol.width + gap + wordmark.width, symbol_h), (0, 0, 0, 0))
canvas.alpha_composite(symbol, (0, 0))
canvas.alpha_composite(wordmark, (symbol.width + gap, (symbol_h - word_h) // 2))
canvas.save(os.path.join(OUT, 'supertrix-logo-header.png'))
print('header lockup', canvas.size)

# Favicon uses the distinct symbol from the official logo.
raw_symbol = tight((0, 0, 308, 235))
for size in (16, 32, 48, 64):
    mark = scale(raw_symbol, round(size * 0.88))
    tile = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    tile.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    tile.save(os.path.join(OUT, f'favicon-{size}.png'))
print('favicon pngs done')

Image.open(os.path.join(OUT, 'favicon-48.png')).save(
    os.path.join(OUT, 'favicon.ico'),
    format='ICO',
    sizes=[(16, 16), (32, 32), (48, 48)],
)
print('favicon.ico done')

# Apple touch icon with an ivory plate so the magenta/cyan symbol stays visible.
plate = Image.new('RGBA', (180, 180), (0, 0, 0, 0))
draw = ImageDraw.Draw(plate)
draw.rounded_rectangle((0, 0, 179, 179), radius=40, fill=(244, 240, 231, 255))
mark = scale(raw_symbol, 132)
plate.alpha_composite(mark, ((180 - mark.width) // 2, (180 - mark.height) // 2))
plate.save(os.path.join(OUT, 'apple-touch-icon.png'))
print('apple-touch-icon done')
