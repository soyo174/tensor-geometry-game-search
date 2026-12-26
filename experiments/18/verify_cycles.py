"""第十八稿。对独立边与五环组成的实例按原始行动规则完整逆推。Python 3.10+。"""
from pathlib import Path
from collections import Counter
from functools import cache
import json
from math import comb

OUT = Path(__file__).resolve().parent


def bits(a):
    while a:
        x = a & -a
        yield x
        a ^= x


def circle_rep(t):
    return min(sum(((t >> i) & 1) << ((z + s*i) % 5) for i in range(5))
               for z in range(5) for s in (1,-1))


REP = [circle_rep(u) for u in range(32)]


def orbit(s, m):
    # 独立边在低两位。五环依次占五位。只压缩目标，不合并行动或持有集。
    c = sorted(REP[(s >> (2+5*i)) & 31] for i in range(m))
    return ((1 << (s & 3).bit_count()) - 1) | sum(t << (2+5*i) for i,t in enumerate(c))


def backward(n, edges, h, targets):
    # 第 j 组 h 位中的第 i 位表示保证终局至少有 i+1 个目标点。
    # 从空持有集出发最多拿到 h 个点。第 d 层取所有大小至多 d 的持有集。
    size = 1 << n
    layers = [[] for _ in range(h+1)]
    for a in range(size):
        if a.bit_count() <= h:
            layers[a.bit_count()].append(a)
    width = (1 << h) - 1
    hit = {x: sum(width << (i*h) for i,s in enumerate(targets) if x & s)
           for x in bits(size-1)}
    low = sum(1 << (i*h) for i in range(len(targets)))
    prev = [0]*size
    for level in layers[1:]:
        for a in level:
            x = a & -a
            p = prev[a ^ x]
            prev[a] = p | ((p << 1 | low) & hit[x])
    for d in reversed(range(h)):
        nxt = [0]*size
        for layer in layers[:d+1]:
            for a in layer:
                free = prev[a]  # 乙放行后甲可以等待
                forced = -1
                for x in bits(a):
                    free |= prev[a ^ x]  # 甲主动交出
                for x,y in edges:
                    if a & x and a & y:  # 乙点名，甲选端点
                        forced &= prev[a ^ x] | prev[a ^ y]
                    if not (a & (x|y)):  # 甲点名，乙选端点
                        free |= prev[a | x] & prev[a | y]
                nxt[a] = free & forced
        if d == 0:
            return [nxt[0],prev[0]] + [prev[1<<i] for i in range(n)],sum(
                (h-d)*len(layers[d]) for d in range(h))
        prev = nxt


def count_table(m, symmetry=True):
    n, h = 5*m+2, 2*m+1
    edges = [(1,2)] + [(1 << (2+5*j+i), 1 << (2+5*j+(i+1)%5))
                       for j in range(m) for i in range(5)]
    weights = Counter((orbit(s,m) if symmetry else s) for s in range(1, 1<<n))
    if symmetry:
        assert len(weights) == 3*comb(7+m,m)-1
    packed,updates = backward(n,edges,h,weights)
    # 首轮等待、得到独立边某个端点、得到环上某个顶点。
    groups = {'wait':[1], 'pair':[2,3], 'cycle':list(range(4,2+n))}
    sums = {name:[[0]*5 for _ in range(n+1)] for name in groups}
    full_b = (1<<n)-4
    for j,(s,multiplicity) in enumerate(weights.items()):
        def value(t):
            b = (t >> (h*j)) & ((1 << h)-1)
            assert b & (b+1) == 0
            return b.bit_count()
        row = [value(t) for t in packed]
        size = s.bit_count()
        if s == full_b:
            witness = row[:4]
        for name,idxs in groups.items():
            for idx in idxs:
                delta = row[idx]-row[0]
                c = sums[name][size]
                c[(delta>0)-(delta<0)+1] += multiplicity
                c[3] += max(-delta,0)*multiplicity
                c[4] += max(delta,0)*multiplicity
    summary = {}
    for name,tab in sums.items():
        q = len(groups[name])
        assert all(v%q == 0 for r in tab for v in r)
        tab = [[v//q for v in r] for r in tab]
        assert all(sum(r[:3]) == comb(n,k) for k,r in enumerate(tab) if k)
        first = next((k for k,r in enumerate(tab) if r[0]),None)
        summary[name] = dict(first_loss=first, totals=list(map(sum,zip(*tab))), by_size=tab)
    if m >= 2:
        assert witness == [h,h-1,h-1,h-1]
        assert summary['pair']['first_loss']==5*m
        assert summary['pair']['totals'][3]==2
        assert summary['cycle']['totals'][3]>=8
        assert summary['cycle']['first_loss']<=5*m-1
    return dict(m=m,n=n,h=h,nonempty=(1<<n)-1,targets_solved=len(weights),
                state_updates=updates,all_cycles=witness,branches=summary)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError("需要启用断言")
    data = []
    for m in (1,2,3):
        doc = count_table(m)
        if m<=2:
            # 小实例完全展开目标集合，复验对称压缩。
            assert count_table(m,False)['branches']==doc['branches']
        data.append(doc)
        print(m,doc['targets_solved'],doc['state_updates'],doc['all_cycles'],
              {k:(a['first_loss'],a['totals']) for k,a in doc['branches'].items()},flush=True)
    (OUT/'cycles.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8',newline='\n')
