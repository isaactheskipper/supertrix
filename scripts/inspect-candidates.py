import os
from PIL import Image, ImageDraw
RAW = os.path.join(os.path.dirname(__file__), "..", ".research", "raw")
names = ["hero-k4a8916", "gz-k4a8909", "gz-k4a8933", "gz-rop01264", "svc-structure",
         "gz-rop01291", "gz-kkl", "gz-k4a8739", "prj-musa", "hero-051a8449"]
tiles = []
for name in names:
    files = [f for f in os.listdir(RAW) if f.startswith(name + ".")]
    im = Image.open(os.path.join(RAW, files[0])).convert("RGB")
    print(name, im.size)
    im.thumbnail((460, 560))
    tile = Image.new("RGB", (480, 600), "#e8e5df")
    tile.paste(im, ((480 - im.width)//2, 8))
    ImageDraw.Draw(tile).text((12, 575), name, fill="#111")
    tiles.append(tile)
sheet = Image.new("RGB", (5*480, 2*600), "#f5f3ef")
for i,t in enumerate(tiles): sheet.paste(t, ((i%5)*480, (i//5)*600))
sheet.save(os.path.join(os.path.dirname(__file__), "..", ".research", "candidates.jpg"), quality=90)
