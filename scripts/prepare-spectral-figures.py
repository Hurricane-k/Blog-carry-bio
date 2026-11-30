"""Extract unwatermarked paper figures; clear only the schematic's blank margin.

The owner explicitly approved deterministic pixel processing instead of AI edits.
Requires Pillow and pdftoppm; these are authoring tools, not website dependencies.
"""
from pathlib import Path
import subprocess
from PIL import Image, ImageChops, ImageDraw

root = Path(__file__).resolve().parent.parent
archive = root / "content/imports/wechat-spectral-reconstruction"
temporary = root / ".preview/spectral-figures"
output = root / "public/images/spectral-reconstruction"
temporary.mkdir(parents=True, exist_ok=True)
output.mkdir(parents=True, exist_ok=True)

for page in (5, 8):
    subprocess.run([
        "pdftoppm", "-f", str(page), "-l", str(page), "-r", "300",
        "-png", "-singlefile", str(archive / "paper.pdf"),
        str(temporary / f"page-{page}-300"),
    ], check=True)

# Bounds measured against an inspected 1800-pixel-high rendering of the paper.
# All curves, labels, and photographs come directly from the published PDF.
figures = {
    "relighting.png": (8, (118, 160, 790, 775)),
    "camera-response-red.png": (5, (118, 180, 466, 456)),
    "camera-response-green.png": (5, (494, 180, 844, 456)),
    "camera-response-blue.png": (5, (870, 180, 1218, 456)),
    "camera-count-error.png": (5, (750, 565, 1158, 840)),
}
for name, (page, bounds) in figures.items():
    with Image.open(temporary / f"page-{page}-300.png") as image:
        scale = image.height / 1800
        image.crop(tuple(round(value * scale) for value in bounds)).save(output / name)

name = "alternating-least-squares.png"
with Image.open(archive / "original-images" / name) as original:
    cleaned = original.convert("RGB")
    # The watermark lies wholly in the white margin below the final blue label.
    ImageDraw.Draw(cleaned).rectangle((740, 477, 1079, 539), fill="white")
    assert ImageChops.difference(original.convert("RGB"), cleaned).getbbox()[1] >= 477
    cleaned.save(output / name)
print("Prepared six figures without generated colors, curves, or experimental pixels.")
