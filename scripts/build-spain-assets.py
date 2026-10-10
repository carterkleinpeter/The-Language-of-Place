"""Create web derivatives and capture metadata without altering Spain originals."""

import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageOps


def build(source: Path, output: Path, manifest: Path) -> None:
    paths = sorted(source.glob('*.jpeg'))
    if not paths:
        raise ValueError(f'No .jpeg photographs found in {source}')
    output.mkdir(parents=True, exist_ok=True)
    manifest.parent.mkdir(parents=True, exist_ok=True)
    records, seen = [], {}
    for path in paths:
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in seen:
            print(f'Duplicate: {path.name} = {seen[digest]}')
            continue
        seen[digest] = path.name
        with Image.open(path) as raw:
            exif = raw.getexif()
            nested = exif.get_ifd(34665) if 34665 in exif else {}
            date = nested.get(36867) or exif.get(36867) or exif.get(306)
            img = ImageOps.exif_transpose(raw).convert('RGB')
            slug = path.stem.lower().replace('_', '-')
            for size in (720, 1800):
                copy = img.copy()
                copy.thumbnail((size, size), Image.Resampling.LANCZOS)
                copy.save(output / f'{slug}-{size}.jpg', quality=86,
                          optimize=True, progressive=True, exif=b'')
            records.append({
                'filename': path.name,
                'slug': slug,
                'width': img.width,
                'height': img.height,
                'date': str(date)[:10].replace(':', '-') if date else None,
            })
    manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n',
                        encoding='utf-8')
    print(f'Built {len(records)} photographs and {len(records) * 2} derivatives.')


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_dir', type=Path,
                        help='Folder containing the original Spain .jpeg files')
    parser.add_argument('--output-dir', type=Path,
                        default=root / 'public/assets/spain')
    parser.add_argument('--manifest-path', type=Path,
                        default=root / 'public/data/spain-manifest.json')
    args = parser.parse_args()
    if not args.source_dir.is_dir():
        parser.error('source_dir must be an existing folder')
    try:
        build(args.source_dir, args.output_dir, args.manifest_path)
    except ValueError as error:
        parser.error(str(error))


if __name__ == '__main__':
    main()
