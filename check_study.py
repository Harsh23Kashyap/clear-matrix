"""Independent exact elimination, CNF and binary-extension checker."""
from fractions import Fraction as F
import hashlib
import itertools
import json
from pathlib import Path

P=Path(__file__).resolve().parent


def eliminate(c,d):
    m=len(c);n=len(c[0])-2*m
    ordering=[n+2*i for i in range(m)]+list(range(n))+[n+2*i+1 for i in range(m)]
    w=[[F(row[j]) for j in ordering]+[F(rhs)] for row,rhs in zip(c,d)]
    for k in range(m):
        pivot=next(i for i in range(k,m) if w[i][k])
        w[k],w[pivot]=w[pivot],w[k]
        factor=w[k][k];w[k]=[value/factor for value in w[k]]
        for i in range(m):
            if i==k:continue
            factor=w[i][k]
            for j in range(len(w[i])):w[i][j]-=factor*w[k][j]
    a=[];b=[]
    for row in w:
        restored=[F(0)]*len(c[0])
        for j,original in enumerate(ordering):restored[original]=row[j]
        a.append(restored);b.append(row[-1])
    return a,b


def equations(a,b,values):
    return all(sum(coefficient*value for coefficient,value in zip(row,values))==rhs for row,rhs in zip(a,b))


def valid_certificate(c,d,cert):
    if cert['status']!='source_compatible':return False
    a,b=cert['recovered_matrix'],cert['recovered_rhs'];m=len(c);n=len(c[0])-2*m;r=cert['mixing_matrix']
    for i in range(m):
        assert all(sum(r[i][k]*a[k][j] for k in range(m))==c[i][j] for j in range(len(c[0])))
        assert sum(r[i][k]*b[k] for k in range(m))==d[i]
    for i,row in enumerate(a):
        assert sum(abs(v) for v in row[:n])==3 and all(v in (-1,0,1) for v in row[:n])
        assert b[i]==3-row[:n].count(-1)
        assert row[n:]==[int(j//2==i) for j in range(2*m)]
    return True


def main():
    path=P/'data/first-outcomes.json';body=json.loads(path.read_text());inputs=json.loads((P/'data/formulas.json').read_text())['formulas']
    expected=[f['id']+f'-mix{r}' for f in inputs for r in range(4)]
    assert [r['id'] for r in body['records']]==expected
    assignments=0;extended=0;witnesses=0;reference_ties=0
    for row in body['records']:
        n,m=row['n'],row['m'];a,b=row['source_matrix'],row['source_rhs'];c,d=row['transmitted_matrix'],row['transmitted_rhs'];cert=row['certificate']
        assert valid_certificate(c,d,cert),row['id']
        aa,bb=eliminate(c,d);assert aa==a and bb==b
        assert cert['recovered_matrix']==a and cert['recovered_rhs']==b and cert['mixing_matrix']==row['mixing_matrix'];reference_ties+=1
        for index,bits in enumerate(itertools.product((0,1),repeat=n)):
            direct=all(any((bits[abs(l)-1]==1) if l>0 else (bits[abs(l)-1]==0) for l in clause) for clause in row['clauses'])
            choices=[]
            for equation,rhs in zip(a,b):
                choices.append([(u,v) for u,v in itertools.product((0,1),repeat=2) if sum(x*y for x,y in zip(equation[:n],bits))+u+v==rhs])
            exists=all(choices)
            assert direct==exists==row['original_truth_table'][index]
            if exists:
                values=list(bits)+[v for pair in (options[0] for options in choices) for v in pair]
                assert equations(a,b,values) and equations(c,d,values);witnesses+=1
            assignments+=1
        if m<=3:
            for values in itertools.product((0,1),repeat=n+2*m):
                assert equations(a,b,values)==equations(c,d,values)
                extended+=1
        print('verified',row['id'],flush=True)
    accepted_mutations=[]
    for row in body['mutations']:
        if valid_certificate(row['matrix'],row['rhs'],row['certificate']):
            accepted_mutations.append({'id':row['id'],'changed':row['changed']})
    result={'status':'pass','cases':len(body['records']),'strong_reference_equal':reference_ties,'original_assignments_checked':assignments,'full_small_extended_assignments_checked':extended,'factorized_extension_witnesses_checked':witnesses,'mutations':len(body['mutations']),'accepted_mutations':accepted_mutations,'first_outcomes_sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    (P/'data/independent-check.json').write_text(json.dumps(result,indent=2)+'\n');print(result)


if __name__=='__main__':main()
