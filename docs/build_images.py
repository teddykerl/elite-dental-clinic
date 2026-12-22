"""Builds every web photo from stills of the clinic's own introduction video.
Stills: src/frames/ (first pass, 1280x720 and 1920x1080) and src/frames2/ (second pass, 1920x1080).
They come from Elite Dental Clinic's Facebook reel. Crops keep the burned-in subtitles (lower middle)
and the corner watermark out. Each crop is processed gently (very light denoise, upscale when the
source is small, soft sharpen, fine grain against banding) and written as NAME.webp (long side 1400) and NAME-sm.webp (long side 720).
Run from the site folder:  python docs/build_images.py   (needs opencv-python-headless, numpy, Pillow)"""
import os
import cv2
import numpy as np
from PIL import Image, ImageFilter

OUT = 'assets/img'
os.makedirs(OUT, exist_ok=True)

# name: (still, (x0, y0, x1, y1) as fractions of the frame)
CROPS = {
    # team
    'dr-samer':        ('frames2/hd2_doc35.jpg',  (0.335, 0.000, 0.665, 0.720)),
    'team-chairside':  ('frames/v26_team.jpg',    (0.290, 0.000, 0.605, 0.700)),
    'team-consult':    ('frames2/hd2_consult.jpg', (0.500, 0.250, 0.920, 0.985)),
    # specialties
    'spec-general':    ('frames2/hd2_treat.jpg',  (0.360, 0.000, 0.800, 0.740)),
    'spec-perio':      ('frames/hd_doc46.jpg',    (0.000, 0.000, 0.620, 0.740)),
    'spec-cosmetic':   ('frames/hd_close30.jpg',  (0.000, 0.000, 0.560, 0.740)),
    'spec-prosth':     ('frames2/hd2_doc42.jpg',  (0.150, 0.000, 0.750, 0.740)),
    # about / the clinic
    'about-waiting':   ('frames/hd_wait.jpg',     (0.200, 0.000, 0.760, 0.760)),
    'space-building':  ('frames/hd_bldg.jpg',     (0.180, 0.000, 0.940, 0.640)),
    'space-hall':      ('frames/v04_hall.jpg',    (0.050, 0.000, 0.600, 0.740)),
    'space-reception': ('frames2/hd2_recep.jpg',  (0.000, 0.140, 0.930, 0.740)),
    'space-room':      ('frames2/hd2_treat.jpg',  (0.000, 0.000, 0.890, 0.740)),
    'space-chair':     ('frames2/hd2_doc19.jpg',  (0.000, 0.000, 0.890, 0.740)),
    # technology
    'tech-camera':     ('frames2/hd2_doc21.jpg',  (0.180, 0.050, 0.780, 0.730)),
    'tech-unit':       ('frames2/hd2_unit.jpg',   (0.000, 0.000, 0.620, 0.740)),
    'tech-certs':      ('frames/hd_certs.jpg',    (0.000, 0.200, 1.000, 0.700)),
    # video poster
    'video-poster':    ('frames/hd_bldg.jpg',     (0.000, 0.000, 1.000, 0.700)),
}

def enhance(bgr, target_long=1400):
    """Keep it photographic: very light denoise, upscale only when small, gentle sharpen, fine grain against banding."""
    h, w = bgr.shape[:2]
    bgr = cv2.fastNlMeansDenoisingColored(bgr, None, 2, 2, 7, 21)
    long = max(h, w)
    if long < target_long:
        s = target_long / long
        bgr = cv2.resize(bgr, (round(w * s), round(h * s)), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(bgr, (0, 0), 1.2)
    bgr = cv2.addWeighted(bgr, 1.35, blur, -0.35, 0)
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 3.2, bgr.shape[:2]).astype(np.float32)[..., None]
    return np.clip(bgr.astype(np.float32) + grain, 0, 255).astype(np.uint8)

def save(bgr, name):
    im = Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
    big = im.copy(); big.thumbnail((1400, 1400), Image.LANCZOS)
    big.save(f'{OUT}/{name}.webp', 'WEBP', quality=86, method=6)
    sm = im.copy(); sm.thumbnail((720, 720), Image.LANCZOS)
    sm.save(f'{OUT}/{name}-sm.webp', 'WEBP', quality=82, method=6)
    return big.size, sm.size

if __name__ == '__main__':
    for name, (src, (x0, y0, x1, y1)) in CROPS.items():
        img = cv2.imread(f'src/{src}')
        if img is None:
            print('MISSING', src); continue
        h, w = img.shape[:2]
        crop = img[round(y0 * h):round(y1 * h), round(x0 * w):round(x1 * w)]
        print(name, *save(enhance(crop), name))
