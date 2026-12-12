import gzip,hashlib,json
from pathlib import Path
P=Path(__file__).resolve().parent
raw=P/'data/first-outcomes.json';body=json.loads(raw.read_text())
compressed=gzip.compress(json.dumps(body,separators=(',',':')).encode(),mtime=0)
(P/'website/study.json.gz').write_bytes(compressed)
(P/'website/index.json').write_text(json.dumps({'cases':len(body['records']),'compressed_sha256':hashlib.sha256(compressed).hexdigest(),'first_outcomes_sha256':hashlib.sha256(raw.read_bytes()).hexdigest(),'formulas_sha256':hashlib.sha256((P/'data/formulas.json').read_bytes()).hexdigest(),'validation':json.loads((P/'data/independent-check.json').read_text())},separators=(',',':'))+'\n')
print('Study gzip',len(compressed),'bytes')
