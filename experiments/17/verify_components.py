"""分量分解与整图子集枚举的交叉复核。"""
from geometry import Arena,subsets
from pathlib import Path
from itertools import product
import json
units=[(5,[3,6,12,24],31),(5,[3,6,12,24,17],3),(4,[3,5,9],15)]

def direct(unit):
    n,E,a=unit
    g=Arena(n,E)
    values=[None]*(g.depth[g.V]+1)
    for i in subsets(a):
        if g.inner[i]: continue
        cost=(a^i).bit_count()
        for r in range(g.depth[g.safe[i]]+1):
            if values[r] is None or cost<values[r]:values[r]=cost
    assert None not in values
    return values
def join(units):
    n,a=0,0
    edges=[]
    for m,ee,s in units:
        edges.extend(x<<n for x in ee)
        a|=s<<n
        n+=m
    return n,edges,a
def conv(U,V):
    arr=[None]*(len(U)+len(V)-1)
    for i,x in enumerate(U):
        for j,y in enumerate(V):
            if arr[i+j] is None or x+y<arr[i+j]:arr[i+j]=x+y
    return arr
def seq(tables):
    a=[0]
    ops=0
    for table in tables:
        ops+=len(a)*len(table)
        a=conv(a,table)
    return a,ops

def main():
    assert __debug__
    base=[direct(u) for u in units]
    full=direct(join(units))
    assert full==seq(base)[0]
    count=0
    for s,t in product(units,repeat=2):
        for x in range(1<<s[0]):
            for y in [0,t[2],(1<<t[0])-1]:
                g1,g2=(*s[:2],x),(*t[:2],y)
                assert direct(join([g1,g2]))==conv(direct(g1),direct(g2))
                count+=1
    out,ops=seq(base*8)
    other,_=seq([full]*8)
    assert out==other
    rec=dict(tables=base,small_full=full,pair_checks=count,vertices=112,components=24,
             direct_local_subsets=sum(2**s[0] for s in units),convolution_entries=ops,curve=out)
    Path(__file__).with_name('components.json').write_text(json.dumps(rec,indent=2)+'\n',encoding='utf8')
    print(rec)
if __name__=='__main__':main()
