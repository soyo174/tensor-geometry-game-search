"""Search a fixed three-centre tree for a short defensive certificate.
The output is checked from scratch, with no search, by audit.py.
Python 3.10+, standard library.
"""
from functools import lru_cache

letters = "c1 c2 c3 t1 t2 t3 u1 L1 R1 w1 u2 L2 R2 w2".split()
fees = (14,1,13,15,13,16,0,0,0,0,0,5,5,2)
edges = [(i,i+3) for i in range(3)]
for i in range(2):
    u = 6+4*i
    edges.extend(((i,u+1),(u+1,u),(u,u+2),(u+2,i+1),(u,u+3)))
N = [0]*14
for i,j in edges:
    N[i] |= 1<<j
    N[j] |= 1<<i
start = (1<<6)|(1<<10)
charged = sum(1<<i for i,a in enumerate(fees) if a)

P = start | 7
from json import dump
import csv
from heapq import heappush, heappop
from pathlib import Path
from itertools import chain

def ids(mask):
    while mask:
        x=mask&-mask
        yield x.bit_length()-1
        mask^=x

fee=[sum(fees[i] for i in ids(a)) for a in range(1<<14)]
nb=[sum(1<<j for j in range(14) if N[j]&a) for a in range(1<<14)]

def powerset(m):
    a=m
    while True:
        yield a
        if a==0:break
        a=(a-1)&m

def child(st,z):
    I,D,t=st
    if z<0:
        assert I&2
        return (I^2,D,t+1)
    x=1<<z
    out=I&N[z]
    return ((I^out)|x,D|(charged&x),t+1+out.bit_count()+fee[x&~D])

def actions(st,rem):
    I=st[0]
    if I&2:yield (-1,)
    for i,j in edges:
        if rem not in (i,j) and not I&(1<<i|1<<j):
            yield (i,j) if (P>>i&1) else (j,i)

def defense(rem):
    B=28 if rem<0 else 29
    def too_early(a,t):
        return a>5 or (a>=5 and t<38) or (a>=4 and t<B)
    @lru_cache(None)
    def default(st):
        I,D,t=st
        for e in powerset(P&~I):
            loss=(I&nb[e]).bit_count()
            if too_early(I.bit_count()+e.bit_count()-loss,t+e.bit_count()+loss+fee[e&~D]):
                return False
        return True

    @lru_cache(None)
    def works(st):
        I,D,t=st
        if too_early(I.bit_count(),t):return False
        if default(st):return True
        if t>=38:return False
        for a in actions(st,rem):
            if not any(works(child(st,z)) for z in a):return False
        return True

    init=(start,0,0)
    assert works(init)
    todo=[(0,init)]
    kept={}
    def covered(st):
        I,D,t=st
        return any(t>=v[2]+fee[D&~v[1]] for v in kept.get(I,[]))
    def penalty(st):
        if default(st) or covered(st):return 0
        if works(st):return 1
        return 2
    while todo:
        _,st=heappop(todo)
        if default(st) or covered(st):continue
        kept.setdefault(st[0],[]).append(st)
        for a in actions(st,rem):
            out=[child(st,z) for z in a]
            g=min(out,key=penalty)
            assert penalty(g)<=1
            if penalty(g)==1:heappush(todo,(g[2],g))
    result=list(chain.from_iterable(kept.values()))
    print("full" if rem<0 else "-"+letters[rem],"states searched",works.cache_info().currsize,"certificate",len(result))
    return result

def attack():
    @lru_cache(None)
    def choose(st):
        I,D,t=st
        if t>28:return False
        if I.bit_count()>=4:return ()
        for a in actions(st,-1):
            if len(a)==2 and all(choose(child(st,z)) is not False for z in a):
                return a
        return False
    def walk(st):
        a=choose(st)
        if not a:
            assert a==()
            print("leaf",st[2],*[letters[j] for j in ids(st[0])])
            return []
        return [letters[z] for z in a]+[walk(child(st,z)) for z in a]
    tree=walk((start,0,0))
    print("attack",tree)
    return tree
if __name__=='__main__':
    ans={"attack":attack(),"defense":{("full" if k<0 else letters[k]):defense(k) for k in [-1,3,4,5,7,8,9,11,12,13]}}
    with Path('certificate.json').open("w",encoding="ascii") as out:
        dump(ans,out,indent=None)
        out.write("\n")
    cases=ans["defense"]
    rows={row for arr in cases.values() for row in arr}
    with Path("labels.csv").open("w",encoding="ascii",newline="") as out:
        w=csv.writer(out,lineterminator="\n")
        w.writerow(["held","past","time","cases_hex"])
        for I,D,t in sorted(rows,key=lambda r:(r[2],r[0],r[1])):
            mask=sum(1<<j for j,ls in enumerate(cases.values()) if (I,D,t) in ls)
            w.writerow([I,D&~I,t,format(mask,"03x")])
    print("rows",len(rows),"instances",sum(map(len,cases.values())))
