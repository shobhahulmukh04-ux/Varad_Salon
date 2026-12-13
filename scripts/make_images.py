"""Build web images from the listing photos in assets-src/luzo (2x Lanczos + mild sharpen + fine grain).
Usage: python3 scripts/make_images.py
"""
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np, os, sys
SRC = "assets-src/luzo"; OUT = "public/img"
PHOTOS = {  # key -> (file, portrait crop box in source px)
 "floor":     ("b3033d7d-6b3b-429d-93b3-e2b4f220043f.jpg", (215, 0, 515, 382)),
 "lounge":    ("c5f25a9a-d3f6-447a-84dd-d4c9d9bec1f8.jpg", (90, 0, 390, 382)),
 "lounge2":   ("7de2709c-44c8-48f9-a8c7-17ea654b2acc.jpg", (250, 0, 550, 382)),
 "wash":      ("03a4f46e-6533-43be-afa7-f60eae3fbea5.jpg", (250, 0, 550, 382)),
 "entrance":  ("f2efb220-a1b7-42d6-9ab0-6d0a0846eb93.jpg", (150, 0, 450, 382)),
}
def grain(im, sigma=3.2):
    a = np.asarray(im).astype(np.float32)
    rng = np.random.default_rng(7)
    n = rng.normal(0, sigma, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8))
def prep(im, scale=2):
    im = im.convert("RGB").resize((im.width*scale, im.height*scale), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return grain(im)
os.makedirs(OUT, exist_ok=True)
for k,(f,box) in PHOTOS.items():
    src = Image.open(os.path.join(SRC,f))
    prep(src).save(f"{OUT}/{k}-wide.webp", quality=80, method=6)
    prep(src.crop(box)).save(f"{OUT}/{k}-tall.webp", quality=82, method=6)
    print(k, "ok")
# OG image 1200x630 from the styling floor
src = Image.open(os.path.join(SRC, PHOTOS["floor"][0])).convert("RGB")
w = prep(src, 2)  # 1360x764
og = w.crop((80, 67, 1280, 697))
og.save(f"{OUT}/og.jpg", quality=84)
print("og ok")
