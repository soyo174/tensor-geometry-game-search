"""小图原始极大极小逆推。核对独立边、端点固定防守和森林举例。"""
from itertools import combinations,product
from pathlib import Path
from collections import Counter
import json

def bits(x):
    while x:
        yield x&-x
        x&=x-1

def direct(n,E,H):
    # 所有目标列的分数直接取整。只复用数组，不用压缩定理。
    N=1<<n
    T=[[(s&a).bit_count() for s in range(N)] for a in range(N)]
    yield T
    for _ in range(H):
        nxt=[]
        for a in range(N):
            f=T[a].copy()
            for x in bits(a):
                f=list(map(max,f,T[a^x]))
            for x,y in E:
                if not a&(x|y):f=list(map(max,f,map(min,T[a|x],T[a|y])))
            for x,y in E:
                if a&x and a&y:f=list(map(min,f,map(max,T[a^x],T[a^y])))
            nxt.append(f)
        T=nxt
        yield T

def local():
    ct=Counter()
    for q in (1,2):
        pairs=[(1<<(2*i),2<<(2*i)) for i in range(q)]
        b=1<<(2*q)
        for p in range(3):
            # 枚举每个初始旧点在中心上的任意邻域。
            for masks in product(range(b),repeat=p):
                n=2*q+p;A=((1<<p)-1)*b
                E=pairs+[(b<<i,y) for i,m in enumerate(masks) for y in bits(m)]
                H=5
                vals=[t[A] for t in direct(n,E,H)]
                ct['boards']+=1
                for S in range(1<<n):
                    old=S&A;r=old.bit_count()
                    full=[e for e in pairs if all(S&x for x in e)]
                    for orient in product(*full):
                        upper=[r]+[r+int(bool(full))]*H
                        for m in range(1,len(orient)+1):
                            for tup in combinations(orient,m):
                                J=sum(tup)
                                B=sum(b<<i for i,c in enumerate(masks) if c&J)
                                cost=m+B.bit_count()
                                for h in range(cost+1,H+1):
                                    upper[h]=max(upper[h],r+m-(B&old).bit_count()+1)
                        for h in range(H+1):
                            assert r<=vals[h][S]<=min(upper[h],r+len(full))
                            ct['directed_bounds']+=1
                if n<=5:
                    xy=(1<<n,2<<n)
                    prev=None
                    for h,v in enumerate(direct(n+2,E+[xy],H)):
                        if h:
                            for S in range(1<<n):
                                before=vals[h][S]
                                after=vals[h-1][S]
                                for sx in (0,*xy,sum(xy)):
                                    assert v[A][S|sx]==(max(before,after+1) if sx==sum(xy) else before)
                                    for x in xy:
                                        assert prev[A|x][S|sx]==after+bool(sx&x)
                                        ct['separate_edge']+=1
                        prev=v
    return dict(ct)

def forest(k):
    # 对子组只允许中心。完整策略窗口与左链证据独立核计。
    assert k>=3
    from itertools import product
    paths=[''.join(t) for j in range(1,k+1) for t in product('01',repeat=j)]
    edges=[('v'+s,'g'+s) for s in paths]
    edges+=[('v'+s[:-1]+'0','v'+s) for s in paths if s.endswith('1')]
    edges+=[('g'+s[:-1],'v'+s) for s in paths if len(s)>1 and s.endswith('0')]
    # 每个私有叶都是悬点，另有一条独立边。
    root={}
    def find(x):
        while x!=root.setdefault(x,x):x=root[x]
        return x
    for x,y in edges:
        assert find(x)!=find(y)
        root[find(x)]=find(y)
    assert len(edges)==2*len(paths)-1
    assert (k-1)*(k+1)==k*k-1
    for u in product('01',repeat=k):
        chosen=[''.join(u[:j]) for j in range(1,k+1)]
        used=set(chosen)|{x[:-1] for x in chosen if x.endswith('0') and len(x)>1}
        assert len(used)==k
    # 左链上任何真子集，都能给每个已收下的 0 端分配互异的旧目标。
    for s in range((1<<k)-1):
        g=(s|(s>>1))&((1<<(k-1))-1)
        assert g.bit_count()>=s.bit_count()
    return dict(k=k,H=k*k+1,centres=len(paths),mixed=3*k+3,
                vertices=(k)*len(paths)+2,paths=2**k,proper=(1<<k)-1)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('请开启断言')
    ans=dict(local=local(),forest=[forest(k) for k in range(3,13)])
    print(ans['local'])
    Path(__file__).with_name('local.json').write_text(json.dumps(ans,indent=2)+'\n',encoding='utf8')
