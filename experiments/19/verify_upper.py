"""逐轮全行动逆推与两端缩减。枚举全部五点以内的有标号简单图。"""
from arena import Game,bits,edges,subs,bound
from collections import Counter
from functools import cache
from pathlib import Path
import json

def trim(g,a,s):
    cover = g.cover[a]
    left = (a&s)&~cover
    nb = {x: [(z,i) for z in bits(g.adj[x]&(cover|(s&~a))) for i in range(2)] for x in bits(left)}
    right = {}
    def augment(x,seen):
        for r in nb[x]:
            if r in seen:
                continue
            seen.add(r)
            if r not in right or augment(right[r],seen):
                right[r]=x
                return True
        return False
    for x in nb:
        augment(x,set())
    free=left^sum(right.values())
    stack=list(bits(free))
    P=free
    Z=0
    while stack:
        for r in nb[stack.pop()]:
            Z |= r[0]
            y=right[r]
            if not y&P:
                stack.append(y)
                P |= y
    assert P.bit_count()==2*Z.bit_count()+free.bit_count()
    assert not g.inside[P] and not any(g.adj[x]&(a|s)&~Z for x in bits(P))
    return s^free,Z

def run(g,H):
    v=g.evaluate(H)
    ct=Counter()
    p=g.n
    sizes=[x.bit_count() for x in g.states]
    def base(a,h,s):
        return sizes[a&s]-min(h,g.tau[a&s])
    independent=[[i for i in subs(a) if not g.inside[i]] for a in g.states]
    @cache
    def high(a,h,s):
        t=v[h][a][s]
        r=a&s
        if t>base(a,h,s):
            if g.inside[a]:
                i=next(i for i in independent[a] if (d:=sizes[a^i])<=h and v[h-d][i][s]==t)
                r |= high(i,h-sizes[a^i],s)
            else:
                opt=next(o for o in g.rows[a][-1] if all(v[h-1][b][s]>=t for b in o))
                for b in opt:
                    r |= high(b,h-1,s)
        assert not r&~s and sizes[r&~a]<=bound(h)[0] and v[h][a][r]==t
        return r
    @cache
    def low(a,h,s):
        if h<=g.tau[a]:
            t=min(h,g.tau[a&s])
            r=(s&~a)|next(u for u in subs(a&s) if g.tau[u]>=t and sizes[u]<=2*t)
        else:
            r,z=trim(g,a,s)
            ct['matching_calls']+=1
            ct['nontrivial']+=bool(z and r!=s)
            assert sizes[r&a]<=3*g.tau[a]+2*sizes[s&~a]
        assert not r&~s and v[h][a][r]==v[h][a][s]-sizes[s^r]
        return r
    for h in range(H+1):
        for a in g.states:
            for s in g.states:
                t=v[h][a][s]
                b=base(a,h,s)
                assert t>=b and (h>g.tau[a] or t==b)
                if g.inside[a]:
                    assert t==max([b]+[v[h-d][i][s] for i in independent[a] if (d:=sizes[a^i])<=h])
                    ct['cleanup_strict']+=t>b
                    ct['cleanup']+=1
                ct['baseline']+=1
                high(a,h,s)
                low(a,h,s)
            if not h:
                continue
            # 对前后每条转移，分别记录首次出现严格正、负见证的阶数。
            signs = {}
            for a1 in g.child[a]:
                ct['transitions']+=1
                best = {-1:p+1,1:p+1}
                before,after = v[h][a],v[h-1][a1]
                for s,(u,w) in enumerate(zip(before,after)):
                    if u==w:
                        continue
                    sign = 1 if w>u else -1
                    best[sign] = min(best[sign],sizes[s])
                    x,i,y,j = (a,h,a1,h-1) if u>w else (a1,h-1,a,h)
                    r = high(x,i,s)
                    t = low(y,j,r)
                    assert not t&~s and sizes[t]<=bound(h)[1]
                    assert v[i][x][t]-v[j][y][t]>=abs(u-w)
                    ct['witnesses']+=1
                    if t!=s:
                        ct['shortened']+=1
                signs[a1] = best
            out = []
            all_children = set(g.child[a])
            for k in range(1,p+1):
                gain = {a1 for a1,d in signs.items() if d[1]<=k<d[-1]}
                loss = {a1 for a1,d in signs.items() if d[-1]<=k<d[1]}
                pp = gain!=all_children and g.plus(a,gain)
                qq = loss!=all_children and not g.plus(a,all_children-loss)
                assert not(pp and qq)
                out.append(int(pp)-int(qq))
            ct[f'H{h}_starts']+=1
            ct[f'H{h}_single_full_gap']+=out[0]!=out[-1]
            ct[f'H{h}_pair_full_gap']+=out[min(p-1,1)]!=out[-1]
            assert out[0]==int(not g.inside[a] and bool(g.inside[g.V^a]))-int(bool(g.inside[a]))
    high.cache_clear()
    low.cache_clear()
    return ct


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    records = {}
    total = Counter()
    for n in range(1,6):
        ct = Counter()
        E = edges(n)
        for mask in range(1<<len(E)):
            g = Game(n,[e for j,e in enumerate(E) if mask>>j&1])
            ct.update(run(g,4))
            ct['graphs']+=1
        records[n]=dict(ct)
        total.update(ct)
        print(n,ct['baseline'],ct['witnesses'],flush=True)
    assert [total[f'H{i}_pair_full_gap'] for i in range(1,5)] == [0,10419,6446,1683]
    print(dict(total),flush=True)
    Path(__file__).with_name('upper.json').write_text(
        json.dumps(dict(by_n=records,total=total),indent=2)+'\n',encoding='utf8',newline='\n')
