import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os

os.makedirs("tests/fixtures", exist_ok=True)
output_path = "tests/fixtures/sample_handwritten_page.png"

# Create a 300 DPI simulated notebook page (1200 x 1600)
w, h = 1200, 1600
img = np.ones((h, w, 3), dtype=np.uint8) * 248  # Warm white paper

# 1. Add subtle lighting gradient / vignette across the paper (phone camera scan simulation)
X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
vignette = 1.0 - 0.18 * ((X - 0.45) ** 2 + (Y - 0.4) ** 2)
for c in range(3):
    img[:, :, c] = np.clip(img[:, :, c] * vignette, 0, 255).astype(np.uint8)

# 2. Draw notebook horizontal ruling lines (light blue lines)
line_spacing = 54
start_y = 180
for y in range(start_y, h - 80, line_spacing):
    cv2.line(img, (70, y), (w - 70, y), (220, 205, 175), 2)  # Light cyan/blue ruling line

# Draw vertical margin line (light red/pink)
cv2.line(img, (180, 50), (180, h - 50), (170, 160, 235), 2)  # Pink/red margin

# 3. Render handwriting text onto page using PIL
pil_img = Image.fromarray(img)
draw = ImageDraw.Draw(pil_img)

# Try loading a handwriting font or standard font
font_to_use = None
font_candidates = [
    "C:/Windows/Fonts/segoepr.ttf",      # Segoe Print
    "C:/Windows/Fonts/segoeprb.ttf",
    "C:/Windows/Fonts/Inkfree.ttf",      # Ink Free
    "C:/Windows/Fonts/comic.ttf",
    "C:/Windows/Fonts/arial.ttf",
]
for f in font_candidates:
    if os.path.exists(f):
        try:
            font_to_use = ImageFont.truetype(f, 38)
            print(f"Using font: {f}")
            break
        except Exception:
            pass

if font_to_use is None:
    font_to_use = ImageFont.load_default()

sample_lines = [
    "The quick brown fox jumps over the lazy dog.",
    "Pack my box with five dozen liquor jugs.",
    "Every word has natural ink flow and spacing.",
    "Handwriting Clone with Computer Vision and AI.",
    "Numbers: 0 1 2 3 4 5 6 7 8 9 and symbols: !? &",
    "ABCDEFGHIJKLM NOPQRSTUVWXYZ",
    "abcdefghijklm nopqrstuvwxyz",
]

cur_y = start_y - 35
for line in sample_lines:
    draw.text((210, cur_y), line, fill=(35, 25, 20), font=font_to_use)
    cur_y += line_spacing

final_img = np.array(pil_img)

# Slight skew simulation (rotate ~0.8 degrees)
center = (w // 2, h // 2)
rot_mat = cv2.getRotationMatrix2D(center, 0.8, 1.0)
final_img = cv2.warpAffine(final_img, rot_mat, (w, h), borderValue=(245, 245, 245))

cv2.imwrite(output_path, final_img)
print(f"Sample handwritten test page saved to: {output_path} ({os.path.getsize(output_path)} bytes)")
