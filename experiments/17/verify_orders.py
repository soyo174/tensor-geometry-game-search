"""Independent finite checks of order geometry. Only the Python standard library is required."""
from itertools import combinations,product
from pathlib import Path
from functools import cache
from collections import Counter
import json
from geometry import bits,subsets

def orders(n):
    pairs=list(combinations(range(n),2))
    for code in range(1<<len(pairs)):
        up=[1<<i for i in range(n)]
        for j,(x,y) in enumerate(pairs):
            if code>>j&1:up[x]|=1<<y
        if all((up[y.bit_length()-1]&~u)==0 for u in up for y in bits(u)):
            yield up

def joint(up,ctr):
    n=len(up)
    V=(1<<n)-1
    upper=[s for s in range(V+1) if all((up[x.bit_length()-1]&s)==up[x.bit_length()-1] for x in bits(s))]
    ideals=[V^s for s in upper]
    @cache
    def lowers(R):
        return tuple(i for i in upper if i!=R and (i&R)==i)
    def or_all(S):
        v=0
        for x in S:v|=x
        return v
    # Enumerate the actual sets of reachable strict successors for small b.
    @cache
    def height(R,k,b):
        if not R:return 0
        m=R.bit_count()
        choices=[T for T in lowers(R) if m-T.bit_count()>=k]
        if not choices:return 0
        if not b:
            # A subfamily with union R and child height at least d exists iff
            # the union of ALL eligible children at height >=d is R.
            for d in range(m//k-1,-1,-1):
                if or_all(T for T in choices if height(T,k,b)>=d)==R:return 1+d
            return 0
        return max([0]+[1+min(height(T,k,b) for T in A) for size in range(2,min(len(choices),b)+1)
                for A in combinations(choices,size) if or_all(A)==R])
    for R in upper:
        if not R:continue
        m=R.bit_count()
        cones=[up[i.bit_length()-1] for i in bits(R)]
        mins=[u for u in cones if not any(u!=w and w&u==u for w in cones)]
        cap=m-max(t.bit_count() for t in cones)
        ctr['residuals']+=1
        for k in range(1,m+1):
            assert height(R,k,0)==cap//k
            ctr['unbounded_length']+=1
        for b in (1,2,3):
            load=min(max(or_all(u for u,p in zip(mins,assign) if p==j).bit_count() for j in range(b))
                     for assign in product(range(b),repeat=len(mins)))
            for k in range(1,m+1):
                h=height(R,k,b)
                assert (h>0)==(k<=m-load)
                ctr['bounded_first']+=1
                if len(mins)==m and b>1:
                    assert h==max(0,(m-((k+b-2)//(b-1)))//k)
                    ctr['antichain_length']+=1
    # On up to four points enumerate ALL truth tables which are increasing on the ideal lattice.
    if n<=4:
        idx={x:i for i,x in enumerate(ideals)}
        tests={(x,y) for x in ideals for y in ideals if x&y==x}
        exact=[]
        for truth in range(1<<len(ideals)):
            f={x:(truth>>i)&1 for i,x in enumerate(ideals)}
            if any(f[x]>f[y] for x,y in tests):continue
            ctr['isotone_functions']+=1
            if all(f[x&y]==min(f[x],f[y]) and f[x|y]==max(f[x],f[y]) for x in ideals for y in ideals):
                exact.append(truth)
        expected=[0,(1<<len(ideals))-1]+[sum(1<<i for i,x in enumerate(ideals) if x>>j&1) for j in range(n)]
        assert sorted(exact)==sorted(expected)
        ctr['commuting_functions']+=len(exact)

def tiny():
    # All public 2 by 2 games on three independent tests with P choosing row first.
    ctr=Counter()
    for a,b,c,d in product(range(8),repeat=4):
        C=(a&b)|(c&d)
        plus=lambda w:C!=w and C&w==C
        minus=lambda w:C!=w and C&w==w
        keep=lambda w:C&w==C
        gain=lambda w:bool(w&~C)
        aa=lambda pred:(pred(a) and pred(b)) or (pred(c) and pred(d))
        bb=lambda pred:(pred(a) or pred(b)) and (pred(c) or pred(d))
        P=aa(plus)
        Q=bb(minus)
        assert not(P and Q)
        if aa(keep) and aa(gain) and not P:ctr['separate_false_positive']+=1
        for t in bits(C):
            assert aa(lambda x:bool(x&t))
        for t in bits(7^C):
            assert bb(lambda x:not x&t)
        ctr['games']+=1
        ctr['strict_P']+=int(P and not all(map(plus,[a,b,c,d])))
        ctr['strict_Q']+=int(Q and not all(map(minus,[a,b,c,d])))
    return dict(ctr)

if __name__=='__main__':
    assert __debug__
    ctr=Counter()
    for n in range(1,6):
        for up in orders(n):
            ctr['n'+str(n)]+=1
            joint(up,ctr)
    record=dict(order_tests=dict(ctr),binary_games=tiny())
    Path(__file__).with_name('orders.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')
    print(record)
