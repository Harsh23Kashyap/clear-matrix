"""Generate the complete registered cohort without running disclosure recovery."""
import itertools
import json
import random
from pathlib import Path

P=Path(__file__).resolve().parent

def main():
    formulas=[{'id':'paper-worked','kind':'paper_worked_example','n':3,'clauses':[[1,2,3],[-1,2,-3]]}]
    universe=[list(lits) for lits in itertools.product((1,-1),(2,-2),(3,-3))]
    for mask in range(1,256):
        formulas.append({'id':f'census-{mask:03d}','kind':'complete_three_variable_family','n':3,'clauses':[c for i,c in enumerate(universe) if mask >> i & 1]})
    for n in (4,6,8):
        for m in (4,8,12):
            for seed in range(4):
                id=f'authored-n{n}-m{m}-s{seed}';r=random.Random('matrix-disclosure-v1:'+id)
                clauses=[]
                for _ in range(m):
                    vs=sorted(r.sample(range(1,n+1),3));clauses.append([v*r.choice((-1,1)) for v in vs])
                formulas.append({'id':id,'kind':'authored_scale_check','n':n,'clauses':clauses})
    assert len(formulas)==292
    (P/'data').mkdir(exist_ok=True)
    (P/'data'/'formulas.json').write_text(json.dumps({'row_mix_replicates':4,'formulas':formulas},indent=2)+'\n')
    print('Prepared292 formulas;1168 row-mix cases planned. No transformation or recovery outcomes evaluated.')

if __name__=='__main__':main()
