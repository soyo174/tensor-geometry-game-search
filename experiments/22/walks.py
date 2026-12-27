"""Expand every reachable leaf of the 16-, 18-, 28- and 86-round strategies.

No search for a global optimum over all goals is performed here. A leaf is a
complete sequence of replies to our strategy. Prices are checked by tracking
which shared neighbours and private leaves really have to be surrendered.
"""
from collections import Counter
from itertools import chain
from pathlib import Path
import json
from period import block, build, capacity, describe, letters


short = {16: ((2,6),(3,4))*5 + ((3,4),(3,4)),
         18: ((2,6),(3,4))*4 + ((3,4),(2,6),(3,4),(4,8),(2,14))}


def literal(h,word):
    """Return an explicit tree via the four-boundary minimum over pivots."""
    n=len(word)
    val,piv=block(word,True)
    assert all(a<b for a,b in word)
    assert all(v[:2]==v[2:] for v in val.values())
    assert all((v[0] % 2) == ((i,j)==(0,n)) for (i,j),v in val.items())
    assert val[0,n][0]==h-1
    def pivot(i,j,t):
        k=piv[i,j][2*int(i!=0)+int(j!=n)]
        return k
    return pivot, [[val[i,j][0] for j in range(i+1,n+1)] for i in range(n)]


def via_capacity(h,info):
    """Construct the periodic tree from the numerical budget recurrence.
    We never use the closed floor formula to choose the recursive queries.
    """
    m=info['prefix']
    p=info['p']
    cap=capacity(p,h)
    ab=letters(p)
    assert cap[(info['q']-1)*p-1][1]<m<=cap[(info['q']-1)*p][1]
    def pivot(i,j,t):
        if j>m:
            assert i==0 and j==m+1
            return m
        # The prefix has right discount one, start parity i%2.
        for s,(a,b) in enumerate(ab):
            if t<b-1: continue
            l=min(j-i-1,cap[t-a][2*(i%2)+1])
            l-=(l+i-s)%2
            if l<0: continue
            r=cap[t-b][2*(1-s)+1] if t>=b else 0
            if l+1+r>=j-i:
                return i+l
        raise AssertionError((i,j,t))
    return pivot


def walk(h,word,pivot,keep):
    n=len(word)
    used=set()
    links=set() # gap IDs of the *internal* old vertices already given away
    history=[]
    stats=Counter()
    depths=Counter()
    slow=None
    logs=[]
    def go(i,j,t,spent):
        nonlocal slow
        if i==j:
            assert len(used)-len(links)==1
            assert 0<=i<=n and spent<=h-1
            # On our examples a never-asked pair remains for the last move.
            assert len(used)<n
            if 0<i<n:
                # The two neighbours of the hidden gap must both be in hand.
                assert i-1 in used and i in used and i in links
            stats[spent]+=1
            depths[len(history)]+=1
            if keep or spent==h-1 and slow is None:
                free=next(q+1 for q in range(n) if q not in used)
                record=dict(gap=i,rounds=spent,steps=list(history),last_pair=free)
                if spent==h-1 and slow is None: slow=record
                if keep: logs.append(record)
            return
        k=pivot(i,j,t)
        assert i<=k<j and k not in used
        used.add(k)
        for x,(lo,hi) in enumerate(((i,k),(k+1,j))):
            # Physical cost is one capture, the private leaves on this end
            # and possibly the one shared old point. All leaves are distinct.
            price=word[k][x]
            link=k+x
            has_shared=0<link<n
            private=price-1-int(has_shared)
            assert private>=0
            fresh=has_shared and link not in links
            if fresh: links.add(link)
            cost=1+private+int(fresh)
            history.append([('L','R')[x]+str(k+1), cost, spent+cost,
                            n-1+len(used)-len(links), link if fresh else 0])
            go(lo,hi,t-price,spent+cost)
            history.pop()
            if fresh: links.remove(link)
        used.remove(k)
    go(0,n,h-1,0)
    assert sum(stats.values())==n+1 and max(stats)==h-1 and slow
    assert len(used)==len(links)==len(history)==0
    if keep: assert [row['gap'] for row in logs]==list(range(n+1))
    return dict(H=h,pairs=n,rank=3*n-1,vertices=2*(sum(chain.from_iterable(word))-n+1)+2,
                paths=sum(stats.values()),histogram=dict(sorted(stats.items())),
                depths=dict(sorted(depths.items())), first_slowest=slow, walks=logs)


def main():
    results=[]
    for h in (16,18,28,86):
        if h in short:
            word=short[h]
            pivot,table=literal(h,word)
        else:
            info=describe(h)
            word=build(info)
            pivot=via_capacity(h,info)
            if h==28:
                _,table=literal(h,word)
        d=walk(h,word,pivot,h<86)
        if h not in short:
            assert all(d[k]==info[k] for k in ('rank','vertices'))
        if h<86: d.update(word=word,intervals=table)
        print(h,{k:v for k,v in d.items() if k not in ['walks','word','intervals','first_slowest']})
        results.append(d)
    Path(__file__).with_suffix('.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':
    main()
