"""Integer checks for the periodic construction. Standard library, Python 3.10+."""
from __future__ import annotations
from itertools import product
from pathlib import Path
import json


def letters(p):
    assert p >= 2
    return (p, 4*p), (2*p+1, 3*p)


def block(word, roots=False):
    """Solve all contiguous blocks with all four boundary conditions.
    Tables use half-open indexing. Neither strict right prices nor parity assumed.
    """
    table = {}
    pivots = {}
    n = len(word)
    for s in range(1, n+1):
        for i in range(n+1-s):
            j = i+s
            val = [10**30]*4
            root = [-1]*4
            for k, (a, b) in enumerate(word[i:j], i):
                left = (a, a-1) if k == i else (a+table[i,k][1], a+table[i,k][3])
                right = (b, b-1) if k == j-1 else (b+table[k+1,j][2], b+table[k+1,j][3])
                for u, v in ((0, 0), (0, 1), (1, 0), (1, 1)):
                    w = 2*u+v
                    candidate = max(left[u], right[v])
                    if candidate < val[w]:
                        val[w], root[w] = candidate, k
            table[i,j] = tuple(val)
            if roots:
                pivots[i,j] = tuple(root)
    return (table, pivots) if roots else table


def sequence(n):
    f = [0,0,0,0,1,1,2]
    d = [0,0,0,1,0,0,1]
    while len(f) <= n:
        f.append(2*(f[-1]//2)+f[-4]+2)
        d.append(d[-4])
    return f[:n+1], d[:n+1]


def periodic_table(p, length):
    """Enumerate every root in the four-state minimax, merging identical words."""
    ab = letters(p)
    table = {}
    for m in range(1, length+1):
        for s in (0, 1):
            val = [10**30]*4
            for k in range(m):
                w = (s+k) % 2
                a, b = ab[w]
                l = table.get((s,k))
                r = table.get((1-w,m-1-k))
                for u in (0,1):
                    x = a+(l[2*u+1] if k else -u)
                    for v in (0,1):
                        y = b+(r[2+v] if k < m-1 else -v)
                        val[2*u+v] = min(val[2*u+v], max(x, y))
            table[s,m] = tuple(val)
    return table


def capacity(p, limit):
    """Independent forward recurrence from the two possible root letters."""
    rows = []
    for t in range(limit+1):
        vals = []
        for start, v in product(range(2), repeat=2):
            best = 0
            for s,(a,b) in enumerate(letters(p)):
                if t < b-v:
                    continue
                left = rows[t-a][2*start+1]
                left -= (left - (s-start)) % 2
                if left < 0:
                    continue
                right = rows[t-b][2*(1-s)+v] if t >= b else 0
                best = max(best, left+1+right)
            vals.append(best)
        rows.append(tuple(vals))
    return rows


def verify_period():
    f,d = sequence(1500)
    checked = comparison = 0
    examples = []
    for p in range(2,33):
        cap = capacity(p, 1500*p)
        for t,row in enumerate(cap):
            n,r = divmod(t,p)
            x = f[n]
            y = f[n]+d[n]*(r == p-1)
            assert row == (x,y,x+(t >= 3*p),y+(t >= 3*p-1)), (p,t,row)
            checked += 4
        if p <= 10:
            tab = periodic_table(p,384)
            for (s,m),cost in tab.items():
                assert cost[0] % p == 0 and cost[0:2] == cost[2:4]
                for u,v in product(range(2),repeat=2):
                    w = cost[2*u+v]
                    assert cap[w-1][2*s+v] < m <= cap[w][2*s+v], (p,s,m,u,v)
                    comparison += 1
        if p == 2:
            examples = [list(r) for r in cap[:33]]
    assert all((f[n] % 2) == 1-d[n] for n in range(3,len(f)))
    assert all(f[n]-f[n-2]-f[n-3] >= 5 for n in range(12,len(f)))
    return dict(moduli=[2,32], max_quotient=1500, capacity_entries=checked,
                raw_moduli=[2,10], max_pairs=384, four_state_costs=comparison,
                sample_capacity_mod2=examples, F=f[:32], d=d[:32])


def least_nondivisor(t):
    assert t>=1
    p=2
    while t%p==0:
        p+=1
    return p


def describe(h, p=None):
    """Build the standard proof family without expanding the graph."""
    p = least_nondivisor(h-1) if p is None else p
    q,r = divmod(h-1,p)
    assert q>=9 and 0<r<p
    n = q-2
    f,d = sequence(n+1)
    m = f[n]+d[n]+1
    assert m%2 == 0 and m <= f[n+1]
    a,b = p+r,q*p
    assert a+(q-1)*p == h-1 and a+(q-2)*p <= b and b+3*p > h-1
    size = 3*(m+1)-1
    # One copy: sum of prices minus one per physical shared neighbour.
    one = (m//2)*(10*p+1)+a+b-m
    return dict(H=h,p=p,q=q,r=r,prefix=m,terminal=[a,b],rank=size,
                vertices=2*one+2,old_targets=m,guarantee=[m+2,m+1])


def build(info):
    return letters(info['p'])*(info['prefix']//2)+(tuple(info['terminal']),)


def finite_clock_check():
    # Exhaust all proper blocks of explicit, moderate-size examples.
    runs=[]
    for p in range(2,12):
        for q in range(9,14):
            for r in range(1,p):
                info=describe(q*p+r+1,p)
                word=build(info)
                n=len(word)
                vals=block(word)
                assert vals[0,n][0] == info['H']-1
                assert vals[0,n-1][1] == (q-1)*p
                for (i,j),cost in vals.items():
                    assert cost[2:] == cost[:2]
                    if (i,j) != (0,n):
                        assert cost[0] % p == 0
                        if j == n:
                            assert cost[0] == q*p
                runs.append(len(vals))
    return dict(words=len(runs), blocks=sum(runs),max_blocks=max(runs),
                p=[2,11],q=[9,13],residues='all nonzero')


def parameters():
    count=0
    excluded=[]
    peak=0
    for h in range(2,1_000_001):
        p=least_nondivisor(h-1)
        q=(h-1)//p
        if q<9:
            excluded.append(h)
            continue
        assert p <= 2+(h-1).bit_length()
        peak=max(p,peak)
        count += 1
    return dict(range=[2,1_000_000], covered=count, outside_parameter_range=excluded,
                max_p=peak)


def main():
    data = dict(period=verify_period(), finite=finite_clock_check(), arithmetic=parameters(),
                cases=[describe(h) for h in [20,24,26,28,30,32,36,42,48,56,62,86,100,121,
                                             128,256,512,1000,2521,4096]])
    print(data['finite'],data['arithmetic'])
    for o in data['cases']:
        if o['H']<=128: print(o)
    Path(__file__).with_suffix('.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':
    main()
