"""Reuse byte-identical assets from frozen, earlier archives in NEW snapshots only.

No pre-existing archive is modified. A new snapshot remains functional if no exact
match exists: the original full copy is retained. Mobile uses <base href="../">.
The Studio is independently versioned; new archive HTML entry points redirect
to the exact matching historical Studio tree, preserving its relative imports.
"""
import hashlib
import html
import json
import os
from pathlib import Path
import re
import shutil
from urllib.parse import quote

VERSION_PATTERN = re.compile(r"v\d+(\.\d+)*[a-z0-9-]*")


def digest(file):
    with file.open("rb") as handle:
        return hashlib.file_digest(handle, "sha256").hexdigest()


def signature(folder):
    if not folder.is_dir() or folder.is_symlink():
        return None
    result = {}
    for path in sorted(folder.rglob("*")):
        if path.is_symlink():
            return None
        if path.is_file():
            result[path.relative_to(folder).as_posix()] = (path.stat().st_size, digest(path))
    return result


def candidates(versions, dest):
    catalog = json.loads((versions / "versions.json").read_text(encoding="utf-8"))
    for entry in catalog["versions"]:
        name = entry["version"]
        if VERSION_PATTERN.fullmatch(name):
            folder = versions / name
            if folder != dest and folder.is_dir() and not folder.is_symlink():
                yield folder


def game_uses_studio(dest):
    # Fail closed if any game source directly references the Studio's local tree.
    for directory in ("js", "css", "data", "m"):
        for path in (dest / directory).rglob("*"):
            if path.is_file() and path.suffix.lower() in (".js", ".mjs", ".css", ".html", ".json"):
                if "sprite-studio" in path.read_text(encoding="utf-8", errors="replace").lower():
                    return True
    return "sprite-studio" in (dest / "index.html").read_text(encoding="utf-8").lower()


def redirect(page, target):
    url = quote(os.path.relpath(target, page.parent).replace(os.sep, "/"), safe="/")
    escaped = html.escape(url, quote=True)
    return ('<!doctype html><html lang="en"><meta charset="utf-8">'
            '<title>Archived Sprite Studio</title>'
            f'<meta http-equiv="refresh" content="0; url={escaped}">'
            f'<p><a href="{escaped}">Open the matching archived Sprite Studio</a></p></html>\n')


def optimize_new_snapshot(dest, versions):
    """Call only for the freshly copied, unregistered release folder."""
    dest, versions = Path(dest), Path(versions)
    if dest.parent.resolve() != versions.resolve():
        raise ValueError("Expected a newly copied direct child of versions")
    catalog = json.loads((versions / "versions.json").read_text(encoding="utf-8"))
    if any(entry["version"] == dest.name for entry in catalog["versions"]):
        raise ValueError("Refusing to change an existing registered archive")
    if dest.is_symlink():
        raise ValueError("Refusing archive symlink")
    anchors = list(candidates(versions, dest))
    report = {}
    phaser = dest / "lib/phaser.min.js"
    pages = [dest / "index.html", dest / "m/index.html"]
    existing_pages = [p for p in pages if p.is_file()]
    if phaser.is_file() and existing_pages:
        old = 'src="lib/phaser.min.js"'
        contents = [p.read_text(encoding="utf-8") for p in existing_pages]
        # Relative URLs are identical on desktop and mobile because mobile has a base tag.
        if all(s.count(old) == 1 for s in contents) and (len(existing_pages) == 1 or '<base href="../">' in contents[1]):
            for anchor in anchors:
                source = anchor / "lib/phaser.min.js"
                if source.is_file() and source.stat().st_size == phaser.stat().st_size and digest(source) == digest(phaser):
                    for page, content in zip(existing_pages, contents):
                        page.write_text(content.replace(old, f'src="../{anchor.name}/lib/phaser.min.js"'), encoding="utf-8")
                    report["phaser"] = {"anchor": anchor.name, "bytes_avoided": phaser.stat().st_size}
                    phaser.unlink()
                    break
    studio = dest / "sprite-studio"
    if studio.is_dir() and not game_uses_studio(dest):
        current = signature(studio)
        if current and "index.html" in current:
            for anchor in anchors:
                source = anchor / "sprite-studio"
                if signature(source) != current:
                    continue
                # Recreate all HTML entry points, not just the home page.
                pages = [name for name in current if name.lower().endswith(".html")]
                total = sum(size for size, _ in current.values())
                shutil.rmtree(studio)
                for name in pages:
                    page = studio / name
                    page.parent.mkdir(parents=True, exist_ok=True)
                    page.write_text(redirect(page, source / name), encoding="utf-8")
                stub_bytes = sum((studio / p).stat().st_size for p in pages)
                report["sprite_studio"] = {"anchor": anchor.name, "bytes_avoided": total - stub_bytes}
                break
    if report:
        (dest / "shared-assets.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report
