"""Makes the 480 and 960 px WebP copies of the site's photos that phones download.

Run it after adding or replacing a photo:  npm run photos:small   (needs Python with Pillow)

public/x/y.jpg  ->  public/small/x/y.jpg.480.webp  and  .960.webp
Originals are never touched. scripts/small-photos.json remembers which version of each photo was
used, so unchanged photos are skipped and the test suite can tell when a copy is out of date.
src/data/photoShapes.json holds width / height of the event and gallery photos: the page lays them out by it.
"""
import hashlib, io, json, re
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC, SMALL, RECORD = ROOT / "public", ROOT / "public/small", ROOT / "scripts/small-photos.json"
WIDTHS = (480, 960)  # keep in step with src/lib/assetUrl.ts

sources = [ROOT / "src/data/teams.ts", ROOT / "src/data/events.ts", ROOT / "src/pages/Gallery.tsx", *(ROOT / "src/data/completed").glob("*.json")]
photos_in = lambda f: {p for p in re.findall(r'"?(?:image|src)"?:\s*"(/[^"]+\.\w+)"', f.read_text("utf8")) if (PUBLIC / p[1:]).is_file()}
people, used = photos_in(sources[0]), set().union(*map(photos_in, sources))


def shrink(source: Path, width: int) -> bytes:
    image = ImageOps.exif_transpose(Image.open(source))
    small = image.width > width
    image = image.convert("RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB")
    if small:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    out = io.BytesIO()
    image.save(out, "WEBP", quality=82, method=6)
    # a photo that is already a small WebP gains nothing from being compressed twice
    original = source.read_bytes()
    return original if not small and source.suffix == ".webp" and len(original) <= out.tell() else out.getvalue()


record = json.loads(RECORD.read_text()) if RECORD.exists() else {}
done, wanted = {}, set()
for photo in sorted(used):
    source = PUBLIC / photo[1:]
    done[photo] = hashlib.md5(source.read_bytes()).hexdigest()
    for width in WIDTHS:
        copy = SMALL / f"{photo[1:]}.{width}.webp"
        wanted.add(copy)
        if record.get(photo) != done[photo] or not copy.exists():
            copy.parent.mkdir(parents=True, exist_ok=True)
            copy.write_bytes(shrink(source, width))

for old in [f for f in SMALL.rglob("*.webp") if f not in wanted]:
    old.unlink()  # copies of photos the site no longer shows
RECORD.write_text(json.dumps(done, indent=2, ensure_ascii=False) + "\n", "utf8")
for width in WIDTHS:
    print(width, "px:", round(sum(f.stat().st_size for f in wanted if f.name.endswith(f"{width}.webp")) / 1024), "KB")
shapes = {}
for photo in done:
    if photo not in people:
        w, h = ImageOps.exif_transpose(Image.open(PUBLIC / photo[1:])).size
        shapes[photo] = round(w / h, 3)
(ROOT / "src/data/photoShapes.json").write_text(json.dumps(shapes, indent=2, ensure_ascii=False) + "\n", "utf8")
print(len(done), "photos, originals", round(sum((PUBLIC / p[1:]).stat().st_size for p in done) / 1024), "KB")
