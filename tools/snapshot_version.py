"""Freeze a playable copy of the game into versions/<version>/.

Every release gets its own folder, so no version is ever erased. The copy is
served by GitHub Pages at https://sukonik.github.io/codemark/versions/<version>/

Usage:
  python3 tools/snapshot_version.py v0.3 --name "Smithing" [--ref <git commit or tag>]

Without --ref it copies the working tree as it is now (the release you're about
to push). With --ref it rebuilds an older release straight from git history.

Inside the copy it changes only three things:
  1. the browser save key, so each archived version keeps its own save and
     never overwrites the latest game's save,
  2. js/version.js (if present): ARCHIVE = true and VERSIONS_URL = '../',
  3. a small "Archived vX · Play latest" badge on index.html and m/index.html.
New working-tree snapshots reuse exact immutable assets where safe; --full-copy
keeps a self-contained copy. Historical --ref rebuilds always keep full copies.
It also adds a stub entry to versions/versions.json for you to fill in.
"""
import argparse, datetime, json, pathlib, re, shutil, subprocess, sys, tarfile, io

from lean_archive import optimize_new_snapshot

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME_PATHS = ["index.html", "m", "css", "js", "data", "lib", "sprite-studio", "art", "docs/design/royal-collection", "docs/design/sovereign-beasts"]

def sh(*a):
    return subprocess.run(a, cwd=ROOT, check=True, capture_output=True).stdout

def copy_from_ref(ref, dest):
    paths = [p for p in GAME_PATHS if subprocess.run(["git", "cat-file", "-e", f"{ref}:{p}"], cwd=ROOT, capture_output=True).returncode == 0]
    tar = sh("git", "archive", "--format=tar", ref, *paths)
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        t.extractall(dest, filter="data")

def copy_from_tree(dest):
    for p in GAME_PATHS:
        src = ROOT / p
        if src.is_dir():
            (dest / p).parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(src, dest / p)
        elif src.exists(): shutil.copy2(src, dest / p)

def badge(version):
    # "../../" is the site root from versions/<v>/ and also from versions/<v>/m/ (which uses <base href="../">)
    return (f'<a href="../../" style="position:fixed;z-index:99;top:calc(6px + env(safe-area-inset-top,0px));left:50%;'
            f'transform:translateX(-50%);background:#0d1310e6;color:#e8c15a;border:1px solid #e8c15a66;border-radius:999px;'
            f'padding:4px 12px;font:600 12px/1.4 system-ui,sans-serif;text-decoration:none;white-space:nowrap">'
            f'Archived {version} · Play latest ▸</a>\n')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("version")
    ap.add_argument("--name", default="")
    ap.add_argument("--ref")
    ap.add_argument("--full-copy", action="store_true", help="Do not reuse assets from prior archives")
    a = ap.parse_args()
    if not re.fullmatch(r"v\d+(\.\d+)*[a-z0-9-]*", a.version): sys.exit("version looks like v0.3")
    dest = ROOT / "versions" / a.version
    if dest.exists(): sys.exit(f"{dest} already exists. Versions are never overwritten.")
    dest.mkdir(parents=True)
    copy_from_ref(a.ref, dest) if a.ref else copy_from_tree(dest)

    st = dest / "js" / "state.js"
    s = st.read_text()
    s2 = re.sub(r"(SAVE_KEY\s*=\s*')([^']+)(')", lambda m: f"{m[1]}{m[2]}@{a.version}{m[3]}", s, count=1)
    if s2 == s: print("warning: SAVE_KEY not found, archived save may share the latest game's slot")
    st.write_text(s2)

    vj = dest / "js" / "version.js"
    if vj.exists():
        v = vj.read_text()
        v = re.sub(r"ARCHIVE = \w+", "ARCHIVE = true", v)
        v = re.sub(r"VERSIONS_URL = '[^']*'", "VERSIONS_URL = '../'", v)
        vj.write_text(v)

    for page in [dest / "index.html", dest / "m" / "index.html"]:
        if page.exists():
            h = page.read_text()
            page.write_text(h.replace("</body>", badge(a.version) + "</body>", 1))

    if not a.ref and not a.full_copy:
        report = optimize_new_snapshot(dest, ROOT / "versions")
        if report: print("immutable shared assets:", json.dumps(report))

    ref = a.ref or "HEAD"
    commit = sh("git", "rev-parse", "--short", ref).decode().strip()
    date = sh("git", "log", "-1", "--format=%cs", ref).decode().strip() if a.ref else datetime.date.today().isoformat()
    vf = ROOT / "versions" / "versions.json"
    data = json.loads(vf.read_text()) if vf.exists() else {"versions": []}
    if not any(x["version"] == a.version for x in data["versions"]):
        data["versions"].insert(0, {"version": a.version, "name": a.name, "date": date, "commit": commit,
                                    "summary": "", "highlights": [], "screenshots": []})
        vf.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
    print(f"froze {a.version} from {ref} ({commit}) into {dest.relative_to(ROOT)}")
    print("next: fill in versions/versions.json, add screenshots under docs/screenshots/, update the README table, tag the commit")

if __name__ == "__main__":
    main()
