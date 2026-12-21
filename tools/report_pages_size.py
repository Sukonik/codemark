"""Report tracked checkout size and archive duplication, without changing Pages.

Byte counts are logical checkout bytes (not compressed artifact or published site size).
Identical Git blob IDs in a clean checkout identify potential deduplication candidates,
not guaranteed savings from compression or a change that is safe for historical URLs.
"""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import subprocess


def measure(root):
    folders, versions, group_bytes = defaultdict(int), defaultdict(int), defaultdict(int)
    blobs = defaultdict(list)
    skipped = []
    raw = subprocess.check_output(["git", "-C", str(root), "ls-files", "--stage", "-z"])
    files = total = 0
    for entry in raw.split(b"\0"):
        if not entry:
            continue
        meta, raw_path = entry.split(b"\t", 1)
        mode, blob, stage = meta.decode().split()
        path = Path(raw_path.decode("utf-8", errors="surrogateescape"))
        source = root / path
        if stage != "0" or mode not in ("100644", "100755") or source.is_symlink() or not source.is_file():
            skipped.append(path.as_posix())
            continue
        size = source.stat().st_size
        total += size
        files += 1
        parts = path.parts
        section = parts[0] if len(parts) > 1 else "(root files)"
        folders[section] += size
        if len(parts) > 2 and parts[0] == "versions" and parts[1].startswith("v"):
            versions[parts[1]] += size
            group_bytes[parts[2]] += size
            blobs[(blob, size)].append(path.as_posix())
    duplicate_bytes = sum(size * (len(paths) - 1) for (_, size), paths in blobs.items())
    return {
        "tracked_checkout_bytes": total,
        "tracked_regular_files": files,
        "archive_bytes": sum(versions.values()),
        "archive_potential_duplicate_bytes": duplicate_bytes,
        "top_level_bytes": dict(sorted(folders.items(), key=lambda x: (-x[1], x[0]))),
        "archive_folder_bytes": dict(sorted(group_bytes.items(), key=lambda x: (-x[1], x[0]))),
        "archive_version_bytes": dict(sorted(versions.items(), key=lambda x: (-x[1], x[0]))),
        "skipped_non_regular_or_missing": skipped,
    }


def markdown(report):
    def fmt(n):
        return f"{n:,} B ({n / 1_000_000:,.2f} MB)"
    lines = ["# Pages size baseline (report only)", "",
             "Tracked checkout size: " + fmt(report["tracked_checkout_bytes"]),
             "Tracked regular files: " + str(report["tracked_regular_files"]),
             "Version archives: " + fmt(report["archive_bytes"]),
             "Theoretical duplicate archive bytes: " + fmt(report["archive_potential_duplicate_bytes"]),
             "", "Logical file bytes, not compressed artifact size. No files were removed or changed.",
             "Duplicate candidates are identical Git blobs within version archives; URL compatibility must be proven before any packaging change."]
    for key, heading in [("top_level_bytes", "Top-level directories"), ("archive_folder_bytes", "Folders inside version archives"), ("archive_version_bytes", "Largest version archives")]:
        lines.extend(["", "## " + heading, "", "| Path | Logical size |", "|---|---:|"])
        for path, size in list(report[key].items())[:20]:
            lines.append(f"| {path.replace('|', '/')} | {fmt(size)} |")
    lines.extend(["", "Skipped non-regular/missing entries: " + str(len(report["skipped_non_regular_or_missing"])), ""])
    return "\n".join(lines)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--json", type=Path, help="Optional full machine-readable report")
    args = parser.parse_args()
    report = measure(args.root.resolve())
    if args.json:
        args.json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(markdown(report))
