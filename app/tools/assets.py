# App icons and splash screens from the game's own pictures: python3 tools/assets.py (run in app/)
# shortcut: the icon is scaled up from icon-512.png; render dev/art/icon.py at full size before launch for a sharper 1024px icon
import glob, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..')
ink = (8, 19, 23)
icon = Image.open(f'{R}/icon-512.png').convert('RGB')
big = icon.resize((1024, 1024), Image.LANCZOS)
big.save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')  # no alpha, as Apple requires
big.save('store-icon-1024.png')
big.resize((512, 512), Image.LANCZOS).save('store-icon-512.png')  # Google Play listing icon
logo = Image.open(f'{R}/img/logo.webp').convert('RGBA')
def splash(w, h):
    c = Image.new('RGB', (w, h), ink)
    s = min(w, h) * 0.55 / logo.width
    g = logo.resize((round(logo.width * s), round(logo.height * s)), Image.LANCZOS)
    c.paste(g, ((w - g.width) // 2, (h - g.height) // 2), g)
    return c
for f in glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'): splash(2732, 2732).save(f)
for f in glob.glob('android/app/src/main/res/drawable*/splash.png'):
    w, h = Image.open(f).size
    splash(w, h).save(f)
for f in glob.glob('android/app/src/main/res/mipmap-*/ic_launcher*.png'):
    w, h = Image.open(f).size
    if 'foreground' in f:  # adaptive icon: full art; the phone shows its middle through a mask
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); g = icon.resize((w, h), Image.LANCZOS)
        c.paste(g, ((w - g.width) // 2,) * 2); c.save(f)
    else:
        icon.resize((w, h), Image.LANCZOS).save(f)
print('ok')
