"""One-off research helper: download the public Supertrix Events photographs
from the official site and build a contact sheet for art direction.
Not part of the shipped app.
"""
import os
import urllib.request
from PIL import Image, ImageOps, ImageDraw

BASE = "https://supertrixevents.co.ke/wp-content/uploads/"
RAW = os.path.join(os.path.dirname(__file__), "..", ".research", "raw")
SHEET = os.path.join(os.path.dirname(__file__), "..", ".research", "contact-sheet.jpg")
os.makedirs(RAW, exist_ok=True)

ITEMS = {
    "hero-k4a8916": "2026/10/K4A8916-780x860.jpg",
    "hero-051a8449": "2026/08/051A8449-scaled.jpg",
    "gz-rop01291": "2026/10/ROP01291-780x860.jpg",
    "gz-kkl": "2026/10/kkl-780x860.jpeg",
    "gz-jk": "2026/10/jk-780x860.jpeg",
    "gz-k4a8219": "2026/10/K4A8219-780x860.jpg",
    "gz-rop01264": "2026/10/ROP01264-780x860.jpg",
    "gz-k4a8296": "2026/10/K4A8296-780x860.jpg",
    "gz-k4a8436": "2026/10/K4A8436-780x860.jpg",
    "gz-k4a8739": "2026/10/K4A8739-780x860.jpg",
    "gz-k4a8909": "2026/10/K4A8909-780x860.jpg",
    "gz-k4a8933": "2026/10/K4A8933-780x860.jpg",
    "gz-k4a9153": "2026/10/K4A9153-780x860.jpg",
    "gz-rop01631": "2026/10/ROP01631-780x860.jpg",
    "gz-rop02231": "2026/10/ROP02231-780x860.jpg",
    "svc-birthday": "2026/09/WhatsApp-Image-2026-09-08-at-15.57.11-3.jpeg",
    "svc-wedding": "2026/09/K4A5309.jpg",
    "svc-state": "2026/09/WhatsApp-Image-2026-09-16-at-12.29.35.jpeg",
    "svc-corporate": "2026/08/WhatsApp-Image-2026-08-11-at-08.28.05-1.jpeg",
    "svc-graduation": "2026/10/WhatsApp-Image-2026-10-02-at-10.42.23-1.jpeg",
    "svc-funeral": "2026/08/758951261_122160868490994956_3583755497076407270_n.jpg",
    "svc-structure": "2026/10/WhatsApp-Image-2026-10-02-at-11.12.07.jpeg",
    "prj-musa": "2026/09/WhatsApp-Image-2026-09-28-at-15.28.24-910x600.jpeg",
    "prj-godwin": "2026/08/051A7678-910x600.jpg",
    "prj-hosea": "2026/08/051A9431-910x600.jpg",
    "about-jmo": "2026/08/jmo-e1785977827160-780x860.jpg",
    "process-a": "2026/08/WhatsApp-Image-2026-08-11-at-08.31.30-1-780x860.jpeg",
    "process-b": "2026/08/WhatsApp-Image-2026-08-11-at-08.37.40-720x860.jpeg",
    "news-partnership": "2026/10/WhatsApp-Image-2026-10-18-at-19.56.46-e1792583054363.jpeg",
    "logo": "2026/08/supertrixeventslogo.png",
}

def fetch(name, rel):
    ext = os.path.splitext(rel)[1].lower()
    path = os.path.join(RAW, name + ext)
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    req = urllib.request.Request(BASE + rel, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
        f.write(r.read())
    return path

paths = {}
for name, rel in ITEMS.items():
    try:
        paths[name] = fetch(name, rel)
        print(name, os.path.getsize(paths[name]))
    except Exception as exc:
        print("FAILED", name, exc)

thumbs = []
for name, path in paths.items():
    try:
        im = Image.open(path).convert("RGB")
        im.thumbnail((260, 260))
        tile = Image.new("RGB", (280, 300), "#e8e5df")
        tile.paste(im, ((280 - im.width) // 2, 8))
        d = ImageDraw.Draw(tile)
        d.text((10, 275), name, fill="#111111")
        thumbs.append(tile)
    except Exception as exc:
        print("THUMB FAIL", name, exc)

cols = 5
rows = (len(thumbs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 280, rows * 300), "#f5f3ef")
for i, tile in enumerate(thumbs):
    sheet.paste(tile, ((i % cols) * 280, (i // cols) * 300))
sheet.save(SHEET, quality=88)
print("SHEET", SHEET)
