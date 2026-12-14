import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const assetsDir = path.resolve('assets');
fs.mkdirSync(assetsDir, { recursive: true });

const pyScript = `
from PIL import Image, ImageDraw

def make_gradient(w, h, c1, c2):
    img = Image.new("RGBA", (w, h))
    # Draw vertical/diagonal gradient via 1D strip resize for speed
    strip = Image.new("RGBA", (256, 256))
    px = strip.load()
    for y in range(256):
        for x in range(256):
            t = (x + y) / 510.0
            r = int(c1[0] * (1 - t) + c2[0] * t)
            g = int(c1[1] * (1 - t) + c2[1] * t)
            b = int(c1[2] * (1 - t) + c2[2] * t)
            px[x, y] = (r, g, b, 255)
    return strip.resize((w, h), Image.Resampling.BICUBIC)

def draw_jar(canvas, cx, cy, scale=1.0):
    w, h = canvas.size
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    s = scale
    # Soft glow circles
    d.ellipse([cx - 420*s, cy - 420*s, cx - 100*s, cy - 100*s], fill=(255, 255, 255, 22))
    d.ellipse([cx + 120*s, cy + 120*s, cx + 460*s, cy + 460*s], fill=(254, 243, 199, 26))
    # Lid
    d.rounded_rectangle([cx - 160*s, cy - 300*s, cx + 160*s, cy - 242*s], radius=int(22*s), fill=(245, 158, 11, 255))
    # Jar body
    d.rounded_rectangle([cx - 210*s, cy - 228*s, cx + 210*s, cy + 292*s], radius=int(64*s), fill=(255, 255, 255, 245))
    # Kefir / Milk layer
    d.rounded_rectangle([cx - 180*s, cy - 60*s, cx + 180*s, cy + 262*s], radius=int(42*s), fill=(253, 230, 138, 255))
    # Vinegar / Amber layer
    d.rounded_rectangle([cx - 180*s, cy + 80*s, cx + 180*s, cy + 262*s], radius=int(42*s), fill=(217, 119, 6, 230))
    # Fermentation bubbles
    for bx, by, br, col in [
        (-85, 10, 20, (255, 255, 255, 210)),
        (15, -20, 14, (255, 255, 255, 210)),
        (85, 35, 24, (255, 255, 255, 210)),
        (-45, 150, 17, (254, 243, 199, 200)),
        (65, 180, 22, (254, 243, 199, 200)),
    ]:
        d.ellipse([cx + (bx - br)*s, cy + (by - br)*s, cx + (bx + br)*s, cy + (by + br)*s], fill=col)
    return Image.alpha_composite(canvas, overlay)

# Icon 1024x1024
icon_bg = make_gradient(1024, 1024, (12, 74, 110), (180, 83, 9))
icon = draw_jar(icon_bg, 512, 512, scale=1.0)
icon.save("assets/icon.png")

# Splash 2732x2732
splash_bg = make_gradient(2732, 2732, (12, 74, 110), (120, 53, 15))
splash = draw_jar(splash_bg, 1366, 1366, scale=1.45)
splash.save("assets/splash.png")
print("Assets regenerated cleanly!")
`;

execSync('python3 - <<\'PY\'\n' + pyScript + '\nPY', { stdio: 'inherit' });
