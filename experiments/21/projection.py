"""第二十一稿。核对原始逆推、独立状态递推及分量省略，均只使用整数。"""
from functools import cache
from itertools import product,combinations
from collections import Counter
from pathlib import Path
import json

def bits(mask):
    while mask:
        yield mask&-mask
        mask&=mask-1

def kept(p,S,old):
    # 每个配对缩为一点。若一个连通分量是无标记的整对树，保留其中心。
    blocks=[S & (3<<(2*i)) for i in range(p)]
    parent=list(range(p))
    def get(i):
        while parent[i]!=i:i=parent[i]
        return i
    arcs=[]
    for u,m in old:
        if not S&u:continue
        vs=[i for i,b in enumerate(blocks) if b&m]
        if not vs:continue
        parent[get(vs[0])]=get(vs[-1])
        arcs.append(vs)
    out=0
    for j in {get(i) for i,b in enumerate(blocks) if b}:
        loc=[b for i,b in enumerate(blocks) if get(i)==j]
        w=[v for v in arcs if get(v[0])==j]
        if all(b.bit_count()==2 for b in loc) and len(w)+1==len(loc) and all(len(v)==2 for v in w):
            out|=sum(loc)
    return out

def check(p,masks,H,ct):
    n=2*p+len(masks)
    N=1<<n
    A=N-(1<<(2*p))
    old=[(1<<(2*p+i),m) for i,m in enumerate(masks)]
    E=[(1<<j,2<<j) for j in range(0,2*p,2)]
    E.extend((x,y) for x,m in old for y in bits(m))
    nb={x:0 for x in bits(N-1)}
    for x,y in E:nb[x]|=y;nb[y]|=x
    # 按原规则对所有持有集和目标做完整表，允许等待、主动交出、强制点名。
    V=[[(s&i).bit_count() for s in range(N)] for i in range(N)]
    raw=[V[A]]
    for h in range(H):
        T=[]
        for i in range(N):
            v=V[i].copy()
            for x in bits(i):v=list(map(max,v,V[i^x]))
            for x,y in E:
                if not (x|y)&i:v=list(map(max,v,map(min,V[i|x],V[i|y])))
            for x,y in E:
                if i&x and i&y:v=list(map(min,v,map(max,V[i^x],V[i^y])))
            T.append(v)
        V=T;raw.append(V[A])
    ct['graphs']+=1
    for S in range(N):
        B=S&~A
        Q=kept(p,S,old)
        if Q!=B:ct['reduced_targets']+=1
        edges=[(x,y) for x,y in E if x&S and y&S]
        @cache
        def jump(h,i,skip):
            score=(i&S).bit_count()
            avail=[(x,y) for x,y in edges if not i&(x|y)]
            if not h or not avail:return score
            ans=score+1
            for e in avail:
                if skip and any((x&~A and not x&Q) or (x&A and not nb[x]&Q) for x in e):continue
                vals=[]
                for x in e:
                    z=1+(nb[x]&i).bit_count()
                    if z>=h:break
                    vals.append(jump(h-z,(i&~nb[x])|x,skip))
                if len(vals)==2:ans=max(ans,min(vals))
            return ans
        for h in range(H+1):
            a=raw[h][S];b=jump(h,A,False);c=jump(h,A,True)
            assert a==b==c,(p,masks,h,S,a,b,c)
            ct['values']+=1
        jump.cache_clear()
        ct['targets']+=1

def trials():
    ct=Counter()
    for p in (1,2,3):
        vs=list(range(2*p))
        M=[sum(1<<v for v in t) for a in (0,1,2) for t in combinations(vs,a)]
        for count in range(3 if p<3 else 2):
            for masks in product(M,repeat=count):check(p,masks,6,ct)
    # 较大的连通链、同侧分支及两个标记的重边。
    for old in [(5,20),(5,24),(6,24),(5,5),(5,9),(3,20),(1,17)]:
        check(3,old,6,ct)
    return dict(ct)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('必须保留断言')
    r=trials()
    print(r)
    Path(__file__).with_name('projection.json').write_text(json.dumps(r,indent=2)+'\n',encoding='utf8')
