#!/usr/bin/env python3
"""Build normalized, metadata-free web derivatives for the Japan photo archive."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

from PIL import Image, ImageOps


ARCHIVE_SIZE = 900
FEATURE_SIZE = 1800
FEATURE_FILENAMES = {
    "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg",
    "IMG_0048.jpeg",
    "IMG_0352.jpeg",
    "IMG_0756.jpeg",
    "IMG_0839.jpeg",
    "IMG_0883.jpeg",
    "IMG_1776.jpeg",
    "IMG_3578.jpeg",
    "IMG_3708.jpeg",
    "IMG_4687.jpeg",
    "IMG_4747.jpeg",
    "IMG_5086.jpeg",
    "IMG_9119.jpeg",
    "IMG_9128.jpeg",
    "IMG_9131.jpeg",
    "IMG_9132.jpeg",
    "IMG_9224.jpeg",
    "IMG_9297.jpeg",
    "IMG_9324.jpeg",
    "IMG_9535.jpeg",
    "IMG_9979.jpeg",
}


def slugify(filename: str) -> str:
    stem = Path(filename).stem.lower().replace("_", "-")
    return re.sub(r"[^a-z0-9-]+", "-", stem).strip("-")


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def output_size(width: int, height: int, max_side: int) -> tuple[int, int]:
    scale = min(1, max_side / max(width, height))
    return max(1, round(width * scale)), max(1, round(height * scale))


def build(source_dir: Path, output_dir: Path, manifest_path: Path) -> None:
    if not source_dir.is_dir():
        raise ValueError("Source directory must exist before regenerating derivatives.")
    candidates = sorted(
        source_dir.glob("*.jpeg"),
        key=lambda path: ("(1)" in path.name, path.name.lower()),
    )
    if not candidates:
        raise ValueError("Source directory contains no .jpeg photographs; existing derivatives were preserved.")
    if source_dir.resolve() == output_dir.resolve():
        raise ValueError("Use a separate output directory to preserve source photographs.")
    output_dir.mkdir(parents=True, exist_ok=True)
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    for prior_derivative in output_dir.glob("*.jpg"):
        prior_derivative.unlink()

    seen_hashes: dict[str, str] = {}
    records: list[dict[str, object]] = []
    derivative_count = 0

    for source_path in candidates:
        digest = file_hash(source_path)
        if digest in seen_hashes:
            continue
        seen_hashes[digest] = source_path.name

        with Image.open(source_path) as raw_image:
            exif = raw_image.getexif()
            capture_value = exif.get(36867) or exif.get(306)
            capture_date = None
            if isinstance(capture_value, str) and len(capture_value) >= 10:
                capture_date = capture_value[:10].replace(":", "-")
            image = ImageOps.exif_transpose(raw_image).convert("RGB")
            width, height = image.size
            slug = slugify(source_path.name)
            variants: dict[str, dict[str, object]] = {}

            sizes = (ARCHIVE_SIZE, FEATURE_SIZE) if source_path.name in FEATURE_FILENAMES else (ARCHIVE_SIZE,)
            for max_side in sizes:
                target_width, target_height = output_size(width, height, max_side)
                derivative = image.resize(
                    (target_width, target_height),
                    Image.Resampling.LANCZOS,
                )
                derivative_name = f"{slug}-{max_side}.jpg"
                derivative_path = output_dir / derivative_name
                derivative.save(
                    derivative_path,
                    "JPEG",
                    quality=82,
                    optimize=True,
                    progressive=True,
                    exif=b"",
                )
                variants[str(max_side)] = {
                    "asset": f"assets/japan/{derivative_name}",
                    "width": target_width,
                    "height": target_height,
                }
                derivative_count += 1

            records.append(
                {
                    "filename": source_path.name,
                    "slug": slug,
                    "width": width,
                    "height": height,
                    "orientation": "landscape" if width > height else "portrait",
                    "captureDate": capture_date,
                    "variants": variants,
                }
            )

    manifest_json = json.dumps(records, ensure_ascii=False, indent=2)
    manifest_path.write_text(
        "window.SIGNAL_FIELD_MANIFEST = " + manifest_json + ";\n",
        encoding="utf-8",
    )
    print(f"Built {len(records)} unique photo records and {derivative_count} derivatives.")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source_dir", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("manifest_path", type=Path)
    args = parser.parse_args()
    try:
        build(args.source_dir, args.output_dir, args.manifest_path)
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
