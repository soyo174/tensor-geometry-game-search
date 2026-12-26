"""不限制中心图的结构。逐目标将完整规则与带代价的独立集递推对照。"""
from arena import Game,bits,edges
from collections import Counter
from functools import cache
from pathlib import Path
import json

def build(n,E,c,b,pair):
    priv={x:((1<<c)-1)<<(n+c*i) for i,x in enumerate(bits((1<<n)-1))}
    common=((1<<b)-1)<<(n*(c+1))
    gsize=n*(c+1)+b
    outside=3<<gsize if pair else 0
    F=[x|y for x,p in priv.items() for y in bits(p|common)]
    g=Game(gsize+2*pair,E+F+([outside] if pair else []))
    return g,priv,common,outside

def run(n,E,c,b,pair,H):
    g,P,B,O=build(n,E,c,b,pair)
    v=g.evaluate(H)
    C=(1<<n)-1
    A=g.V^C^O
    ct=Counter(graphs=1)
    @cache
    def win(u,j,d,i,w):
        if w<0:
            return False
        if i.bit_count()>=j:
            return True
        if w<2:
            return False
        return any(all(win(u,j,d|x,(i&~g.adj[x])|x,w-2-(0 if d&x else c))
                       for x in bits(e)) for e in g.inside[u&~i])
    @cache
    def core(h,s):
        r=(s&A).bit_count()
        if not h or not g.inside[s&C]:
            return r
        u=sum(x for x in bits(s&C) if not s&P[x])
        m=(s&B).bit_count()
        ans=r+1
        for t in range(1,h):
            j=t+m
            if (not m and g.tau[s&C]<=t) or not win(u,j,0,0,h-1-b+j):
                break
            ans=r+t+1
        return ans
    for s in g.states:
        for h in range(H+1):
            f=core(h,s&~O)
            if O and h and s&O==O:
                f=max(f,1+core(h-1,s&~O))
            assert f==v[h][A][s],(n,E,c,b,pair,h,s,f,v[h][A][s])
            ct['values']+=1
            ct['private_marked']+=bool(s&A&~B)
            ct['common_marked']+=bool(s&B)
            ct['extra_with_common_marked']+=bool(s&B and core(h,s&~O)>(s&A).bit_count()+1)
            if O and h:
                x=O&-O
                post=core(h-1,s&~O)+int(bool(x&s))
                assert post==v[h-1][A|x][s]
                ct['after_pair']+=1
    core.cache_clear()
    win.cache_clear()
    return ct

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    totals=Counter()
    records=[]
    for n in range(1,5):
        E=edges(n)
        for c in range(3):
            for b in range(3):
                for pair in range(2):
                    if n*(c+1)+b+2*pair>8:
                        continue
                    ct=Counter()
                    for m in range(1<<len(E)):
                        ct.update(run(n,[e for i,e in enumerate(E) if m>>i&1],c,b,pair,9))
                    records.append(dict(n=n,c=c,b=b,pair=pair,**ct))
                    totals.update(ct)
        print(n,dict(totals),flush=True)
    Path(__file__).with_name('guards.json').write_text(
        json.dumps(dict(H=9,by_shape=records,total=totals),indent=2)+'\n',encoding='utf8',newline='\n')
