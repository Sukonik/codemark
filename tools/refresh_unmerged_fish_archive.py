"""Refresh only the still-unmerged v0.40.4.6 snapshot after final design approval."""
import json, pathlib, re, shutil, subprocess
root=pathlib.Path('.')
v='v0.40.4.6'
archive=root/'versions'/v
assert archive.is_dir()
for name in ('data/pets.json','js/fish-art.js','js/world.js','js/ui.js','js/state.js'):
    src=root/name
    dst=archive/name
    assert dst.is_file(), name
    if name=='js/state.js':
        s=src.read_text()
        s2=re.sub(r"(SAVE_KEY\s*=\s*')([^']+)(')",lambda m:f"{m[1]}{m[2]}@{v}{m[3]}",s,count=1)
        assert s!=s2
        dst.write_text(s2)
    else:
        shutil.copyfile(src,dst)
catalog=root/'versions/versions.json'
d=json.loads(catalog.read_text())
e=next(e for e in d['versions'] if e['version']==v)
e['commit']=subprocess.check_output(['git','rev-parse','--short','HEAD'],text=True).strip()
e['screenshots']=sorted(p.name for p in (root/'docs/screenshots'/v).glob('*.jpg'))
highlight='All 25 companions have 1–4 base damage; calm companions defend only in nearby fights and still find treasure.'
if highlight not in e['highlights']: e['highlights'].append(highlight)
catalog.write_text(json.dumps(d,indent=1,ensure_ascii=False)+'\n')
for path in (root/'README.md',root/'docs/RELEASES.md'):
    s=path.read_text()
    if highlight not in s:
        anchor='- Eight-companion cap and existing ownership preserved'
        assert anchor in s, str(path)
        s=s.replace(anchor,anchor+'\n- '+highlight,1)
        path.write_text(s)
