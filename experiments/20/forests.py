"""按树根生成有根森林，再以各分量所有根编码的最小值去重。Python 3.10+。"""
from functools import cache
from pathlib import Path
@cache
def forests(n,k=None):
    if not n:return [()]
    if k is None:k=n
    l=[]
    for i in range(min(k,n),0,-1):
        for t in forests(i-1):
            for s in forests(n-i,i):
                if not s or sz(s[0])<i or t>=s[0]:l.append((t,)+s)
    return l
@cache
def sz(t):return sum(map(sz,t))+1
def graph(t):
    v=0
    e=[]
    def walk(t,p):
        nonlocal v
        for s in t:
            x=v;v+=1
            if p>=0:e.append((x,p))
            walk(s,x)
    walk(t,-1)
    return e
def canonical(n,e):
    L=[[] for _ in range(n)]
    for i,j in e:L[i].append(j);L[j].append(i)
    seen=set()
    def dfs(x,p=-1):
        seen.add(x)
        return tuple(sorted([dfs(y,x) for y in L[x] if p!=y]))
    out=[]
    for i in range(n):
        if i not in seen:
            old=set(seen);dfs(i)
            out.append(min(dfs(j) for j in seen-old))
    return tuple(sorted(out))
def allg(n):
    done=set()
    for t in forests(n):
        e=graph(t)
        s=canonical(n,e)
        if s in done:continue
        done.add(s)
        yield e

if __name__=='__main__':
    cases=[1,2,3,6,10,20,37,76,153,329,710]
    d=Path(__file__).resolve().parent/'tmp'
    d.mkdir(exist_ok=True)
    with (d/'forests.in').open('w',encoding='ascii') as f:
        for n,expected in enumerate(cases,1):
            L=list(allg(n))
            if len(L)!=expected:raise ValueError(n)
            print(n,len(L))
            for e in L:print(n,len(e),*[i for p in e for i in p],file=f)
