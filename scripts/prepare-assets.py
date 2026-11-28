"""Prepare optimised WebP assets from the verified public Supertrix photographs.
One-off build helper; output goes to public/images.
"""
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, ".research", "raw")
OUT = os.path.join(ROOT, "public", "images")
os.makedirs(OUT, exist_ok=True)


def src(name):
    for f in os.listdir(RAW):
        if f.startswith(name + "."):
            return os.path.join(RAW, f)
    raise FileNotFoundError(name)


def make(name, source, size, centering=(0.5, 0.5), quality=80):
    im = Image.open(src(source)).convert("RGB")
    im = ImageOps.exif_transpose(im)
    fitted = ImageOps.fit(im, size, method=Image.LANCZOS, centering=centering)
    path = os.path.join(OUT, name + ".webp")
    fitted.save(path, "WEBP", quality=quality, method=6)
    print(f"{name:22} {size[0]}x{size[1]}  {os.path.getsize(path)//1024} KB")


# Hero — the cinematic walking couple. Portrait frame, subject centred.
make("hero", "gz-k4a8909", (1200, 1600), (0.5, 0.45), 82)
make("hero-sm", "gz-k4a8909", (720, 960), (0.5, 0.45), 78)

# Opening editorial portrait.
make("intro", "hero-k4a8916", (1200, 1500), (0.5, 0.45))
make("intro-sm", "hero-k4a8916", (720, 900), (0.5, 0.45), 78)

# Five pinned chapters — the verified process, each with its own real frame.
make("chapter-01", "svc-structure", (1600, 1000), (0.5, 0.5))
make("chapter-02", "gz-rop01291", (1600, 1000), (0.5, 0.55))
make("chapter-03", "gz-rop01264", (1600, 1000), (0.5, 0.5))
make("chapter-04", "gz-k4a8933", (1600, 1000), (0.5, 0.42))
make("chapter-05", "gz-k4a8739", (1600, 1000), (0.5, 0.45))

# Selected work.
make("work-01", "hero-k4a8916", (1000, 1250), (0.5, 0.45))
make("work-02", "prj-musa", (1000, 1250), (0.5, 0.45))
make("work-03", "prj-godwin", (1000, 1250), (0.5, 0.4))
make("work-04", "prj-hosea", (1000, 1250), (0.5, 0.35))
make("work-05", "hero-051a8449", (1000, 1250), (0.5, 0.5))

# Services — one distinct frame each.
make("service-01", "gz-rop01291", (900, 1125), (0.5, 0.55))
make("service-02", "gz-k4a8933", (900, 1125), (0.5, 0.42))
make("service-03", "svc-corporate", (900, 1125), (0.5, 0.45))
make("service-04", "svc-state", (900, 1125), (0.5, 0.5))
make("service-05", "svc-birthday", (900, 1125), (0.5, 0.5))
make("service-06", "svc-graduation", (900, 1125), (0.5, 0.45))
make("service-07", "svc-funeral", (900, 1125), (0.5, 0.5))
make("service-08", "svc-structure", (900, 1125), (0.5, 0.5))
make("service-09", "prj-hosea", (900, 1125), (0.5, 0.4))

# Gallery — mixed orientations for an asymmetric wall.
gallery = [
    ("gallery-01", "gz-kkl", (1100, 1375), (0.5, 0.5)),
    ("gallery-02", "gz-rop01264", (1200, 800), (0.5, 0.5)),
    ("gallery-03", "gz-k4a8219", (1100, 1375), (0.5, 0.5)),
    ("gallery-04", "svc-corporate", (1200, 800), (0.5, 0.5)),
    ("gallery-05", "gz-k4a8436", (1100, 1375), (0.5, 0.45)),
    ("gallery-06", "svc-graduation", (1200, 800), (0.5, 0.5)),
    ("gallery-07", "gz-k4a9153", (1100, 1375), (0.5, 0.45)),
    ("gallery-08", "svc-state", (1200, 800), (0.5, 0.5)),
    ("gallery-09", "gz-rop01631", (1100, 1375), (0.5, 0.45)),
    ("gallery-10", "svc-birthday", (1100, 1375), (0.5, 0.5)),
    ("gallery-11", "gz-rop02231", (1200, 800), (0.5, 0.5)),
    ("gallery-12", "prj-musa", (1100, 1375), (0.5, 0.45)),
]
for item in gallery:
    make(*item)

# Studio / journal.
make("studio-portrait", "about-jmo", (1000, 1250), (0.5, 0.35))
make("studio-detail", "process-a", (1200, 800), (0.5, 0.5))
make("journal-01", "news-partnership", (1200, 800), (0.5, 0.5))
make("journal-02", "process-b", (1200, 800), (0.5, 0.5))
make("journal-03", "gz-k4a8739", (1200, 800), (0.5, 0.45))

print("\nTotal assets:", len([f for f in os.listdir(OUT) if f.endswith('.webp')]))
print("Total size:", round(sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1024 / 1024, 2), "MB")
