"""在删减后的配对路径上分别搜索 H 和 H-1；不使用空隙对手或二分策略。"""
from functools import cache
from itertools import product
from pathlib import Path
from collections import Counter
import json

def profiles(n):
    # 逐位置选活跃对，任意相邻活跃对之间可标或不标。每个活跃对两端都是目标。
    for m in range(1<<n):
        z=m&(m>>1)
        u=z
        while True:
            yield m,u
            if not u:break
            u=(u-1)&z

def raw(chains,n,C,P,spare,counter,H,extra=0,fee=0):
    N=n*len(chains)
    centre=(1<<(2*(N+extra)))-1
    adj={}; edges=[]; R=0; private={}; other={}
    def edge(x,y):
        edges.append((x,y));adj[x]=adj.get(x,0)|y;adj[y]=adj.get(y,0)|x
    for j,(m,u) in enumerate(chains):
        for i in range(n):
            idx=j*n+i
            L=1<<(2*idx); right=2*L
            if (m>>i)&1:edge(L,right)
            private[L]=C+P-2;private[right]=C-2
            if i==0:other[L]=0
            if i==n-1:other[right]=0
            if i<n-1:
                if u>>i&1:
                    g=1<<(2*(N+extra)+idx);R|=g
                    edge(right,g);edge(g,4*L)
                else:
                    other[right]=4*L;other[4*L]=right
    for i in range(N,N+extra):
        x=1<<(2*i);edge(x,2*x)
        private[x]=private[2*x]=fee-1
    @cache
    def value(I,D,h):
        now=I.bit_count()-R.bit_count()
        score=now+int(spare and h>0)
        if h<=0:return now
        for x,y in edges:
            if I&(x|y):continue
            score=max(score,now+1)
            # 每个应手都可反复取得已访问过的点。交出只计算实际尚未交出的邻点。
            for z in (x,y):
                # 若一个端点的续值不高于 score，就不再搜索另一个端点。
                cost=1+(adj[z]&I).bit_count()
                if z&centre and not z&D:
                    cost+=private[z]
                    if z in other and not (other[z]&D):cost+=1
                if cost>=h:break
                v=value((I&~adj[z])|z,D|(z&centre),h-cost)
                if v<=score:break
                if z==x:first=v
            else:
                score=min(first,v)
        return score
    a=value(R,0,H-1);b=value(R,0,H)
    counter['states']+=value.cache_info().currsize
    value.cache_clear()
    return a,b

def trial(k,C,P,ncopies,fee=0):
    n=1<<(k-1); opts=list(profiles(n));ct=Counter();best=None
    H=k*C+P+fee
    assert C>=max(k+P+1,(k-2)*P+2) and P>=2
    if fee:assert 2*k<=fee<=3*k-1 and C>=6*k-2 and P==2
    for groups in product(opts,repeat=ncopies):
        size=sum(2*m.bit_count()+u.bit_count() for m,u in groups)
        for spare,extra in product((False,True),range(3 if fee else 1)):
            # 允许附带一个已被省略、始终可作末轮边的完整对。
            # 对于占满所有位置的模式，spare=True 作为额外的放宽测试。
            a,b=raw(groups,n,C,P,spare,ct,H,extra,fee)
            ct['profiles']+=1
            assert a<=b<=a+1
            if b>a:
                ct['jumps']+=1
                assert size>=3*n-1 and any(m==(1<<n)-1 and u==(1<<(n-1))-1 for m,u in groups),(k,C,P,groups,a,b)
                if fee:assert extra>=1
                if not spare:
                    best=min(size+2*extra,best or (size+2*extra))
            if not spare and extra==int(bool(fee)) and size==3*n-1 and groups[0]==((1<<n)-1,(1<<(n-1))-1):
                assert (a,b)==(1+extra,2+extra)
    assert best==3*n-1+2*int(bool(fee))
    res=dict(k=k,C=C,P=P,H=H,extra_fee=fee,copies=ncopies,segment_pairs=n,min_active_targets=best,**ct)
    print(res,flush=True);return res

if __name__=='__main__':
    if not __debug__:raise RuntimeError('需保留断言')
    data=[trial(*z) for z in [(3,6,2,2),(3,8,4,2),(4,8,2,1),(4,12,5,1),(3,16,2,2,6),(3,18,2,2,8)]]
    Path(__file__).with_name('chains.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')
