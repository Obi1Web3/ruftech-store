from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError
import re

source = Path('storage/legacy-images')
destination = Path('src/public/uploads/images')
destination.mkdir(parents=True, exist_ok=True)
if source.exists():
    for path in sorted(source.iterdir()):
        if path.suffix.lower() not in {'.png', '.jpg', '.jpeg', '.webp'} or not path.is_file():
            continue
        try:
            with Image.open(path) as probe:
                probe.verify()
            with Image.open(path) as image:
                image = ImageOps.exif_transpose(image)
                image.thumbnail((1800, 1400), Image.Resampling.LANCZOS)
                if image.mode not in ('RGB', 'RGBA'):
                    image = image.convert('RGBA' if 'transparency' in image.info else 'RGB')
                stem = re.sub(r'[^a-z0-9]+', '-', path.stem.lower()).strip('-')
                image.save(destination / f'{stem}.webp', 'WEBP', quality=84, method=6)
        except (OSError, UnidentifiedImageError, ValueError) as error:
            print(f'Skipped invalid image {path.name}: {error}')
print(f'Converted images into {destination}')
profiles = ['classical-tile', 'flat-tile', 'roman-tile', 'wood-tile', 'nosen-tile']
illustrations = Path('src/public/images/profiles')
illustrations.mkdir(parents=True, exist_ok=True)
for index, slug in enumerate(profiles):
    panels = ''.join(f'<path d="M{x} {90+(index%2)*8} l42 -30 v100 l-42 30z" fill="{["#56616b","#75808a","#49545f","#69737c","#414c56"][index]}" stroke="#d8dde0" stroke-width="3"/>' for x in range(45, 550, 42))
    (illustrations / f'{slug}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 250"><rect width="640" height="250" fill="#e7eaeb"/><path d="M25 175L320 34l295 141v48H25z" fill="#2c363e"/>{panels}<text x="36" y="232" fill="#bf781c" font-family="Arial" font-size="13" letter-spacing="2">RUFTECH ROOF PROFILE</text></svg>', encoding='utf-8')
