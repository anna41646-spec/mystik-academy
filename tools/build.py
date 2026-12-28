"""Build the standalone Pages directory. No source artwork is edited."""
import json, hashlib, subprocess, shutil, re, sys, os
from pathlib import Path
from media import optimize
root=Path(__file__).resolve().parents[1]
os.chdir(root)
out=root/'dist'
if out.exists():
    sys.exit('Move the existing dist directory before building.')
out.mkdir()
sw=Path('sw.js').read_text()
if '// GENERATED_PACK_IMPORT' not in sw:
    sw=sw[:sw.index('self.PACK=')]+'// GENERATED_PACK_IMPORT\n'+sw[sw.index('const scope ='):]
paths=json.loads(subprocess.check_output(['node','-e',r"""
const s=require('fs').readFileSync('sw.js','utf8').split(/\/\/ GENERATED_PACK_IMPORT|self[.]PACK=/)[0]
console.log(JSON.stringify(require('vm').runInNewContext(s+'; GAME_FILES')))
"""]))
source={}
for url in paths:
    name=url.split('?')[0][2:]
    if not url.startswith('./') or '..' in Path(name).parts or name in source or not Path(name).is_file():
        raise ValueError(url)
    source[name]=url
    (out/name).parent.mkdir(exist_ok=True,parents=True)
    original=root/'_originals'/name
    shutil.copyfile(original if original.is_file() else root/name,out/name)
report=optimize(out)
def checksum(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def files(): return sorted(p for p in out.rglob('*') if p.is_file())
def stringify(obj): return json.dumps(obj,separators=(',',':'),ensure_ascii=False)
# JSON whitespace only. Keep JS semantics, comments in source, and CSS cascade intact.
for p in out.rglob('*.json'):
    data=p.read_text()
    mini=stringify(json.loads(data))
    if len(mini.encode())<p.stat().st_size and json.loads(mini)==json.loads(data): p.write_text(mini)
base=json.loads(Path('tools/baseline.json').read_text())
hashes={}; pack={}
for p in files():
    name=p.relative_to(out).as_posix()
    k='./'+name
    h=checksum(p)
    hashes[k]=h
    prev=base.get(name,{})
    pack[k]=prev['url'] if prev.get('hash')==h else k+'?v='+h[:24]
book=set(report['containers']['encyclopedia-v2.2.html']['refs'])
for n,item in report['containers'].items():
    if n.startswith('cauldron'):book.difference_update(item['refs'])
inject='self.PACK='+stringify(pack)+';\nself.HASHES='+stringify(hashes)+';\nself.BOOK_ASSETS='+stringify(['./media/'+n for n in sorted(book)])+';'
assert sw.count('// GENERATED_PACK_IMPORT')==1
(out/'sw.js').write_text(sw.replace('// GENERATED_PACK_IMPORT',inject))
for f in files():
    if f.suffix=='.js': subprocess.run(['node','--check',str(f)],check=True)
    if f.suffix in ('.html','.css','.js'):
        for link in re.findall(r"""(?:src=|href=|url\()[\x22']?([.\w/-]+\.(?:png|webp|svg|js|css|html|jpg))\b""",f.read_text()):
            if (f.parent/link).is_file() or (out/link).is_file(): continue
            raise ValueError((f,link))
report['files']={p.relative_to(out).as_posix():dict(size=p.stat().st_size,sha256=checksum(p)) for p in files()}
total=sum(v['size'] for v in report['files'].values())
report['reused']=sum((out/k[2:]).stat().st_size for k,v in pack.items() if v==base.get(k[2:],{}).get('url'))
Path('audit.json').write_text(json.dumps(report,indent=2))
print('Published bytes:',total,'Reusable from 126:',report['reused'],'Media savings:',report['bytes_saved'])
if total>800_000_000: print('::warning::Pages build exceeds 800 MB')
if total>1_000_000_000: sys.exit('Pages budget exceeded')
