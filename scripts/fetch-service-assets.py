"""Download and optimise service-specific photographs from the official site.

One-off build helper; output goes to public/images/services.
"""
import os
import urllib.request
from PIL import Image, ImageDraw, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, '.research', 'service-photos')
OUT = os.path.join(ROOT, 'public', 'images', 'services')
os.makedirs(RAW, exist_ok=True)
os.makedirs(OUT, exist_ok=True)
BASE = 'https://supertrixevents.co.ke/wp-content/uploads/'

# Each entry: slug -> (hero original path, [gallery original paths])
SERVICES = {
    'weddings-and-engagements': (
        '2026/09/K4A5309.jpg',
        ['2026/09/051A0581-scaled.jpg', '2026/09/051A0821-scaled.jpg',
         '2026/09/MEP-0433-scaled.jpg', '2026/09/051A0625-1-scaled.jpg'],
    ),
    'event-planning': (
        '2026/10/WhatsApp-Image-2026-10-02-at-11.12.07.jpeg',
        ['2026/10/WhatsApp-Image-2026-10-02-at-11.12.14-1.jpeg',
         '2026/10/WhatsApp-Image-2026-10-02-at-11.12.14.jpeg',
         '2026/10/WhatsApp-Image-2026-10-02-at-11.11.58.jpeg',
         '2026/09/WhatsApp-Image-2026-09-08-at-16.36.59-3.jpeg'],
    ),
    'corporate-events': (
        '2026/09/WhatsApp-Image-2026-09-16-at-12.29.35.jpeg',
        ['2026/08/FB_IMG_1787044900450.jpg', '2026/08/1787044953210.jpg',
         '2026/08/1787044923236.jpg', '2026/08/FB_IMG_1787044909772.jpg'],
    ),
    'state-and-county-functions': (
        '2026/09/IMG-20260916-WA0010-e1789556289912.jpg',
        ['2026/09/IMG-20260916-WA0015.jpg', '2026/09/IMG-20260916-WA0012.jpg',
         '2026/09/WhatsApp-Image-2026-09-16-at-12.29.28.jpeg',
         '2026/09/WhatsApp-Image-2026-09-16-at-12.29.34.jpeg'],
    ),
    'birthdays-and-gender-reveals': (
        '2026/09/WhatsApp-Image-2026-09-08-at-15.57.11-3.jpeg',
        ['2026/09/WhatsApp-Image-2026-09-08-at-15.57.12-2.jpeg',
         '2026/09/WhatsApp-Image-2026-09-08-at-15.57.13-1.jpeg',
         '2026/09/WhatsApp-Image-2026-09-08-at-15.57.14-2.jpeg',
         '2026/09/WhatsApp-Image-2026-09-08-at-15.57.10.jpeg'],
    ),
    'graduation-ceremonies': (
        '2026/08/WhatsApp-Image-2026-08-11-at-08.28.05-1.jpeg',
        ['2026/08/1787045305995.jpg', '2026/08/1787045284510.jpg',
         '2026/08/1787045266970.jpg'],
    ),
    'funerals-and-memorials': (
        '2026/10/WhatsApp-Image-2026-10-02-at-10.42.23-1.jpeg',
        ['2026/10/WhatsApp-Image-2026-10-02-at-10.42.20.jpeg',
         '2026/10/WhatsApp-Image-2026-10-02-at-10.42.20-1.jpeg',
         '2026/08/FB_IMG_1787045452584.jpg'],
    ),
    'bespoke-structural-venues': (
        '2026/08/758951261_122160868490994956_3583755497076407270_n.jpg',
        ['2026/08/FB_IMG_1787045134917.jpg', '2026/08/1787045553394.jpg',
         '2026/08/586037417_122123652968994956_8447971651317553002_n.jpg',
         '2026/08/586062046_122123653028994956_6031477102045131422_n.jpg'],
    ),
    'sporting-events': (
        '2026/11/WhatsApp-Image-2026-11-09-at-15.23.36.jpeg',
        ['2026/08/FB_IMG_1787044864824.jpg', '2026/08/FB_IMG_1787045308260.jpg',
         '2026/11/WhatsApp-Image-2026-11-09-at-15.20.36-1.jpeg',
         '2026/11/WhatsApp-Image-2026-11-09-at-15.24.07-1.jpeg'],
    ),
}


def fetch(rel):
    name = rel.replace('/', '__')
    ext = os.path.splitext(rel)[1].lower()
    path = os.path.join(RAW, name + ext)
    if os.path.exists(path) and os.path.getsize(path) > 2000:
        return path
    request = urllib.request.Request(BASE + rel, headers={
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        'Referer': 'https://supertrixevents.co.ke/',
    })
    with urllib.request.urlopen(request, timeout=90) as response, open(path, 'wb') as handle:
        handle.write(response.read())
    return path


def make(name, source, size, centering=(0.5, 0.5)):
    image = Image.open(source).convert('RGB')
    image = ImageOps.exif_transpose(image)
    fitted = ImageOps.fit(image, size, method=Image.LANCZOS, centering=centering)
    target = os.path.join(OUT, name + '.webp')
    fitted.save(target, 'WEBP', quality=81, method=6)
    return os.path.getsize(target) // 1024

contacts = []
for slug, (hero, gallery) in SERVICES.items():
    try:
        source = fetch(hero)
        size = make(f'{slug}-hero', source, (1600, 1000), (0.5, 0.45))
        print(f'{slug:32} hero {size} KB')
    except Exception as error:
        print('HERO FAIL', slug, error)
        continue
    for index, rel in enumerate(gallery, 1):
        try:
            source = fetch(rel)
            size = make(f'{slug}-{index}', source, (1000, 1250), (0.5, 0.45))
            print(f'  {slug}-{index:26} {size} KB')
        except Exception as error:
            print('  GALLERY FAIL', slug, index, error)

print('files', len([f for f in os.listdir(OUT) if f.endswith('.webp')]))
