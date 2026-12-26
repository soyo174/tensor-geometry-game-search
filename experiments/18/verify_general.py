"""对照第十八稿的局部引理、缩小目标集的构造以及各阶方向。"""
from arena import Game,bits,edges,subs,bound
from collections import Counter
from functools import cache
from pathlib import Path
import json


def run(g,H,all_s=True):
    v = g.evaluate(H)
    ct = Counter()
    p = g.n
    sizes = [s.bit_count() for s in g.states]
    C = g.cover
    N = g.adj
    tau = g.tau
    L = [bound(h)[0] for h in range(H+1)]
    def base(a,h,s):
        r = a&s
        return sizes[r]-min(h,tau[r])

    @cache
    def high(a,h,s):
        # 保留已经持有的目标。只有超出保守下界时才向各分支递归。
        t = v[h][a][s]
        r = a&s
        if t>base(a,h,s):
            assert h>tau[a]
            d = sum(x for x in bits(a) if sizes[N[x]&a]>=h)
            for e in g.inside[a]:
                if not e&d:
                    d |= next(x for x in bits(e) if v[h-1][a^x][s]>=t)
            assert sizes[d]<=h*(h-1)
            for x in bits(d):
                b = a^x
                assert v[h-1][b][s]>=t
                r |= high(b,h-1,s)
            move = next(opt for opt in g.rows[a][-1] if all(v[h-1][b][s]>=t for b in opt))
            for b in move:
                r |= high(b,h-1,s)
        assert not r&~s and sizes[r&~a]<=L[h] and v[h][a][r]==t
        return r

    @cache
    def low(a,h,s):
        r = a&s
        b = s&~a
        if tau[a]>=h:
            z = min(h,tau[r])
            take = next(u for u in subs(r) if sizes[u]<=2*z and tau[u]>=z)
        else:
            cover = C[a]
            take = cover&r
            for x in bits(cover|b):
                for y in list(bits(N[x]&r))[:h]:
                    take |= y
        out = b|take
        assert not out&~s and v[h][a][out] == v[h][a][s]-sizes[s^out]
        return out

    for h in range(H+1):
        for a in g.states:
            for s in g.states:
                t = v[h][a][s]
                b = base(a,h,s)
                assert t>=b and (h>tau[a] or t==b)
                ct['baseline']+=1
                if all_s:
                    high(a,h,s)
                    low(a,h,s)
                if h==0:
                    continue
                for x in bits(a):
                    if sizes[N[x]&a]>=h and t>b:
                        assert v[h-1][a^x][s]>=t
                        ct['release_bonus']+=1
                    if sizes[N[x]&a&s]>=h:
                        assert v[h-1][a^x][s]>=t
                        ct['release_neighbors']+=1
                    if x&s:
                        continue
                    assert t<=v[h][a^x][s]
                    ct['outside']+=1
                    if all(sizes[N[y]&s&a]>=h for y in bits(N[x]&(a|s))):
                        assert v[h][a][s|x]==1+v[h][a^x][s]==1+t
                        ct['drop_target']+=1
                        if N[x]&(a|s):
                            ct['drop_nonisolated']+=1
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
                    if not all_s and s!=g.V:
                        continue
                    x,i,y,j = (a,h,a1,h-1) if u>w else (a1,h-1,a,h)
                    delta = x^y
                    r = high(x,i,s)|(s&delta)
                    t = low(y,j,r)|(s&delta)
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
    Path(__file__).with_name('general.json').write_text(
        json.dumps(dict(by_n=records,total=total),indent=2)+'\n',encoding='utf8',newline='\n')
