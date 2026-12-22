import json, pathlib, re, subprocess, sys
v,name,summary,*highlights=sys.argv[1:]
root=pathlib.Path('.')
version=root/'js/version.js'
s=version.read_text()
s=re.sub(r"export const VERSION = '[^']+';",f"export const VERSION = '{v}';",s)
s=re.sub(r"export const VERSION_NAME = '[^']+';",f"export const VERSION_NAME = '{name}';",s)
version.write_text(s)
subprocess.run(['python3','tools/snapshot_version.py',v,'--name',name],check=True)
cat=root/'versions/versions.json';data=json.loads(cat.read_text());entry=data['versions'][0]
assert entry['version']==v
gallery=root/'docs/screenshots'/v
shots=sorted(p.name for p in gallery.glob('*.jpg'))
assert len(shots)>=2 and any('desktop' in p for p in shots) and any('phone' in p for p in shots)
entry.update(summary=summary,highlights=highlights,screenshots=shots,mobile=True)
cat.write_text(json.dumps(data,indent=1,ensure_ascii=False)+'\n')
readme=root/'README.md';s=readme.read_text()
desk=next(p for p in shots if 'desktop' in p);phone=next(p for p in shots if 'phone' in p)
section=f"""## Current release

<!--latest-->{v} · {name}<!--/latest-->

**[Play it](https://sukonik.github.io/codemark/)** · **[Phone](https://sukonik.github.io/codemark/m/)** · [Release notes](docs/RELEASES.md) · [Guide](docs/release-guides.md)

{summary}

"""+'\n'.join('- '+h for h in highlights)+f"""

| Desktop | Phone |
|---|---|
| ![Gameplay](docs/screenshots/{v}/{desk}) | <img src="docs/screenshots/{v}/{phone}" alt="Phone gameplay" width="200"> |

Every release stays playable at its own link and keeps its own save, so no version is ever erased. See [all versions](https://sukonik.github.io/codemark/versions/).

"""
s=re.sub(r'## Current release\n.*?(?=## Planned Artwork Updates:|## A look around)',lambda _:section,s,flags=re.S);readme.write_text(s)
rel=root/'docs/RELEASES.md';s=rel.read_text();block=f"## {v} · {name}\n\n{summary}\n\n"+'\n'.join('- '+h for h in highlights)+f"\n\n[Desktop](https://sukonik.github.io/codemark/versions/{v}/) · [Phone](https://sukonik.github.io/codemark/versions/{v}/m/)\n\n![Gameplay](screenshots/{v}/{desk})\n\n"
s=s.replace('Newest first. Every release stays playable at its own link.\n\n','Newest first. Every release stays playable at its own link.\n\n'+block,1);rel.write_text(s)
