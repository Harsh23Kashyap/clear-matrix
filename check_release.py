import gzip,hashlib,json,re
from pathlib import Path
P=Path(__file__).resolve().parent
for name,sha in json.loads((P/'freeze.json').read_text()).items():assert hashlib.sha256((P/name).read_bytes()).hexdigest()==sha,name
raw=P/'data/first-outcomes.json';meta=json.loads((P/'website/index.json').read_text());gz=(P/'website/study.json.gz').read_bytes()
assert meta['first_outcomes_sha256']==hashlib.sha256(raw.read_bytes()).hexdigest()
assert meta['compressed_sha256']==hashlib.sha256(gz).hexdigest()
assert json.loads(gzip.decompress(gz))==json.loads(raw.read_text())
assert meta['validation']==json.loads((P/'data/independent-check.json').read_text())
assert meta['formulas_sha256']==hashlib.sha256((P/'data/formulas.json').read_bytes()).hexdigest()
html=(P/'website/index.html').read_text();ids=re.findall(r'\bid="([^"]+)"',html);assert len(ids)==len(set(ids))
for path in re.findall(r'(?:src|href)="([^"]+)"',html):
 if not path.startswith(('https:','http:','#')):assert (P/'website'/path).is_file(),path
for path in re.findall(r"url\(['\"]?([^)'\"]+)",(P/'website/style.css').read_text()):assert (P/'website'/path).is_file(),path
manifest=json.loads((P/'publication-manifest.json').read_text())['runtime_files'];files={str(x.relative_to(P/'website')) for x in (P/'website').rglob('*') if x.is_file()};assert files==set(manifest)
for name,sha in manifest.items():assert hashlib.sha256((P/'website'/name).read_bytes()).hexdigest()==sha,name
print('Frozen scientific files, exact public projection, source hashes, HTML assets and all runtime bodies pass.')
