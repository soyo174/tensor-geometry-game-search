"""第二十稿。两层构造的有限核验、三宽树分解与一般参数核对。
不依赖第三方库，Python 3.10+。取完整对，固定乙的端点方向作上界，
另算甲只保留已取得中心的可行策略作下界。两者相合时夹住原博弈。
"""
from itertools import combinations, product
from pathlib import Path
from collections import Counter
from functools import cache
import json

def prices(k, H):
    C,D=divmod(H-1,k)
    W=4*k
    assert C>=8*k*k
    X=C+2*k-3+D
    assert X>W and C-2>W
    assert (k+1)*(C-2)>H-1
    assert k*(C-2)+W>H-1
    assert (k-1)*(X+W)<=H-2
    assert X+(k-1)*(C-2)==H-2
    assert X+C+(k-2)*(C-2)>H-1
    return C,D,W,X

def build(k,H):
    C,D,W,X=prices(k,H)
    E=[]; A=set(); bags=[]; total=0
    def vertex():
        nonlocal total
        total+=1
        return total
    def bag(par,*pts):
        bags.append((par,pts))
        return len(bags)-1
    def old(parent,*nbr):
        i=vertex(); A.add(i)
        for x in nbr:E.append((x,i))
        bag(parent,i,*nbr)
    def node(cats,depth=1,par=-1,prev=None):
        pair=(vertex(),vertex()); E.append(pair)
        cur=bag(par,*pair,*(() if prev is None else (prev,)))
        if prev is not None:
            for _ in range(W):old(cur,prev,*pair)
        for v,t in zip(pair,cats):
            extend=t in ('X','L') and depth<k
            price={'X':X,'L':C-2,'N':C,'P':C+D,'F':1}[t]
            for _ in range(price-1-(W if extend else 0)):old(cur,v)
            if extend:node('LL',depth+1,cur,v)
    node('FF')
    for _ in range(k-1):node('NN')
    node('XP');node('XP')
    # 把各分量根连成一棵树，验证顶点出现袋数减同顶点树边数等于 1。
    edges=set();cnt=Counter();mx=0
    for i,(p,b) in enumerate(bags):
        if i and p<0:p=0
        assert p<i and len(set(b))==len(b)
        mx=max(mx,len(b)-1)
        cnt.update(b)
        if p>=0:cnt.subtract(set(b)&set(bags[p][1]))
        edges.update(tuple(sorted(e)) for e in combinations(b,2))
    assert len(cnt)==total and set(cnt.values())=={1}
    assert all((x,y) in edges and not (x in A and y in A) for x,y in E)
    assert mx==3
    # 任意第一组共享点取三个，与所邻接的三个中心形成 K_{3,3} 子图。
    return dict(k=k,H=H,C=C,remainder=D,vertices=total,old=len(A),edges=len(E),
        bags=len(bags),width=mx,threshold=2**k+2*k-2)

# 两层时，不完整对从定向上界中去掉。终端完整对只需区分两端均干净
# 及至少一端有私有标记。与它们相连的上层共享组另行记录。
def small(D):
    k=2;H=65+D;C,D,W,X=prices(k,H)
    pairs=[(0,1),(2,3),(4,5),(6,7),(8,9)]
    # 普通，U 根，U 子对，V 根，V 子对
    costs=[C,C,X,C+D,C-2,C-2,X,C+D,C-2,C-2]
    groups=[(2,4,5),(6,8,9)]
    cloud=[sum(1<<j for j in g) for g in groups]
    def bill(j):
        b=sum(p for i,p in enumerate(costs) if (j>>i)&1)
        for mask,(a,_,_) in zip(cloud,groups):
            if j&mask and not j&(1<<a):b+=W
        return b
    fees={s:bill(s) for s in range(1<<10) if s.bit_count()<=k}
    @cache
    def plans(active):
        ids=[i for i in range(5) if active>>i&1]
        return tuple(tuple(sum(1<<v for v in z) for m in range(1,k+1)
                        for z in combinations(row,m) if fees[sum(1<<v for v in z)]<=H-1)
                     for row in product(*(pairs[i] for i in ids)))
    ct=Counter();examples=[]
    # 0 不完整，1 完整且无私标，2 完整含私标。内部对用 -1 或两位标记。
    for N,U,L,V,R,g in product(range(3),range(-1,4),range(3),range(-1,4),
                                 range(3),product(range(3),repeat=2)):
        types=(N-1,U,L-1,V,R-1)
        active=sum(1<<i for i,j in enumerate(types) if j>=0)
        p=sum(max(0,j)<<(2*i) for i,j in enumerate(types))
        # 每份私标只扣一，每个共享组至多扣二，给出放宽后的上界。
        # 可行策略只使用实际未超上限的标记，遇到已截断的类型不取该支。
        if not active:
            # 没有完整目标对时，乙能保护所有中心目标。
            ct['patterns']+=1;ct['both_exact']+=1
            continue
        @cache
        def gain(j):
            return j.bit_count()-(j&p).bit_count()-sum(b for m,b in zip(cloud,g) if j&m)
        def upper(t):
            z=min(active.bit_count(),1+min(max([0]+[gain(j) for j in r if fees[j]<=t-1]) for r in plans(active)))
            if z==k+1:
                # 满额时，第一次点完整对得到的中心必须还在最终独立集里。
                # 否则取得再交出浪费两轮，而最大余量只有一轮。
                # 在这次点名以前，防守可以先做与定向无关的决定。
                first=any(all(any(j&(3<<(2*i)) and fees[j]<=t-1 and gain(j)>=k
                                  for j in r) for r in plans(active))
                          for i in range(5) if active>>i&1)
                if not first:
                    ct['first_refinements']+=1
                    z=k
            return z
        @cache
        def play(t,j=0):
            # 只取完整、尚未使用的对。先站稳，再用空余完整对或带标记的
            # 入组点和未取的另一端进行最后一次取得。
            if j&p or any(z>=2 and j&m for z,m in zip(g,cloud)):return -99
            last=any(active>>i&1 and not j&(3<<(2*i)) for i in range(5))
            last=last or any(z and (j&m) and
                 any(active>>(a//2)&1 and not (j>>a&1) for a in group)
                 for z,m,group in zip(g,cloud,groups))
            score=gain(j)+int(last)
            if j.bit_count()==k:return score
            for i in range(5):
                if active>>i&1 and not j&(3<<(2*i)):
                    children=[j|(1<<x) for x in pairs[i]]
                    if max(fees[y] for y in children)<=t-1:
                        score=max(score,min(play(t,y) for y in children))
            return score
        u=upper(H); b=play(H,0)
        v=upper(H-1); a=play(H-1,0)
        assert a<=v and b<=u and v<=u
        ct['patterns']+=1
        if u==b and a==v:ct['both_exact']+=1
        if a<u:
            ct['potential_jump']+=1
            assert u==b==3 and a==v==2,(types,g,u,v,a,b)
            assert ((active&6)==6 or (active&24)==24) and 2*active.bit_count()>=6
            if active==7 and not examples:examples.append([types,g])
        else:
            assert v==a==b==u
        gain.cache_clear();play.cache_clear()
    assert examples
    return dict(remainder=D,**ct)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('需要开启断言')
    def run():
        for k in range(2,121):
            for d in range(k):prices(k,8*k**3+d+1)
        graphs=[build(k,8*k**3+1+k//2) for k in range(2,9)]
        checks=[small(d) for d in (0,1)]
        return dict(bags=graphs,two_levels=checks,price_cases=sum(range(2,121)),
                    scale=[dict(k=k,H=8*k**3+1,order=2**k+2*k-2) for k in (4,8,12,16,17,20,24,32,40)])
    r=run()
    print(r['two_levels'])
    Path(__file__).with_name('gates.json').write_text(json.dumps(r,indent=2)+'\n',encoding='utf8')
