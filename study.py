"""Exact audit of the Section III-B integer layout; see PROTOCOL.md."""
from fractions import Fraction
import itertools
import json
import random
from pathlib import Path

P=Path(__file__).resolve().parent


def inverse(matrix):
    n=len(matrix)
    work=[[Fraction(v) for v in row]+[Fraction(i==j) for j in range(n)] for i,row in enumerate(matrix)]
    for col in range(n):
        pivot=next((i for i in range(col,n) if work[i][col]),None)
        if pivot is None:return None
        work[col],work[pivot]=work[pivot],work[col]
        q=work[col][col];work[col]=[v/q for v in work[col]]
        for row in range(n):
            if row!=col:
                q=work[row][col]
                work[row]=[a-q*b for a,b in zip(work[row],work[col])]
    return [row[n:] for row in work]


def multiply(a,b):
    return [[sum(x*y for x,y in zip(row,col)) for col in zip(*b)] for row in a]


def encode(n,clauses):
    m=len(clauses);a=[];b=[]
    for i,clause in enumerate(clauses):
        row=[0]*(n+2*m)
        for literal in clause:row[abs(literal)-1]+=1 if literal>0 else -1
        row[n+2*i]=row[n+2*i+1]=1
        a.append(row);b.append(3-sum(lit<0 for lit in clause))
    return a,b


def recover(c,d):
    m=len(c)
    if not m or len(d)!=m or any(len(row)!=len(c[0]) for row in c):return {'status':'unsupported','reason':'shape'}
    n=len(c[0])-2*m
    if n<3 or any(not isinstance(v,int) for row in c for v in row) or any(not isinstance(v,int) for v in d):return {'status':'unsupported','reason':'integer_layout'}
    if any(c[r][n+2*i]!=c[r][n+2*i+1] for r in range(m) for i in range(m)):
        return {'status':'unsupported','reason':'auxiliary_pairs_differ'}
    inferred=[[row[n+2*i] for i in range(m)] for row in c]
    inv=inverse(inferred)
    if inv is None:return {'status':'unsupported','reason':'singular_anchor'}
    augmented=multiply(inv,[row+[v] for row,v in zip(c,d)])
    if any(v.denominator!=1 for row in augmented for v in row):return {'status':'unsupported','reason':'noninteger_reconstruction'}
    a=[[int(v) for v in row[:-1]] for row in augmented];b=[int(row[-1]) for row in augmented];clauses=[]
    for i,(row,rhs) in enumerate(zip(a,b)):
        if any(v not in (-1,0,1) for v in row[:n]) or sum(v!=0 for v in row[:n])!=3:return {'status':'unsupported','reason':'literal_schema'}
        if rhs!=3-sum(v==-1 for v in row[:n]):return {'status':'unsupported','reason':'right_hand_side_schema'}
        if any(v!=int(j//2==i) for j,v in enumerate(row[n:])):return {'status':'unsupported','reason':'auxiliary_schema'}
        clauses.append([(j+1)*(1 if v>0 else -1) for j,v in enumerate(row[:n]) if v])
    return {'status':'source_compatible','mixing_matrix':inferred,'recovered_matrix':a,'recovered_rhs':b,'recovered_clauses':clauses}


def build_mix(m,seed):
    rng=random.Random('disclosure-row-mix-v1:'+seed);rejected=0
    while True:
        r=[[rng.randrange(2) for _ in range(m)] for _ in range(m)]
        if inverse(r) is not None:return r,rejected
        rejected+=1


def truth(clauses,bits):
    return all(any(bits[abs(lit)-1]==int(lit>0) for lit in clause) for clause in clauses)


def run():
    destination=P/'data'/'first-outcomes.json'
    if destination.exists():raise FileExistsError('Preserve the first outcome file')
    formulas=json.loads((P/'data/formulas.json').read_text())['formulas'];records=[];negative=[]
    for formula in formulas:
        n,clauses=formula['n'],formula['clauses'];a,b=encode(n,clauses);m=len(a)
        truth_bits=[truth(clauses,list(bits)) for bits in itertools.product((0,1),repeat=n)]
        for rep in range(4):
            id=formula['id']+f'-mix{rep}';r,rejected=build_mix(m,id);c=multiply(r,a);d=[row[0] for row in multiply(r,[[v] for v in b])]
            certificate=recover(c,d)
            records.append({'id':id,'formula_id':formula['id'],'kind':formula['kind'],'n':n,'m':m,'clauses':clauses,'source_matrix':a,'source_rhs':b,'mixing_matrix':r,'singular_draws_rejected':rejected,'transmitted_matrix':c,'transmitted_rhs':d,'certificate':certificate,'original_truth_table':truth_bits})
            if rep==0 and formula['kind']!='complete_three_variable_family':
                for mutation in ('auxiliary_member','zero_anchor','rhs_increment','zero_original_column'):
                    cc=[row[:] for row in c];dd=d[:]
                    if mutation=='auxiliary_member':cc[0][n+1]+=1
                    elif mutation=='zero_anchor':
                        for row in cc:row[n]=row[n+1]=0
                    elif mutation=='rhs_increment':dd[0]+=1
                    else:
                        for row in cc:row[0]=0
                    negative.append({'id':id+'-'+mutation,'parent':id,'mutation':mutation,'matrix':cc,'rhs':dd,'changed':cc!=c or dd!=d,'certificate':recover(cc,dd)})
        print('recorded',formula['id'],flush=True)
    destination.write_text(json.dumps({'schema':1,'records':records,'mutations':negative},indent=2)+'\n')
    print('Saved',len(records),'cases and',len(negative),'predetermined mutations',flush=True)


if __name__=='__main__':run()
