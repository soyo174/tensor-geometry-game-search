"""Exact independent first times up to rotation and reflection."""
from functools import cache
def run(k):
    n=3*k+1
    U=(1<<n)-1
    @cache
    def canonical(s):
        t=int(bin(s)[2:][::-1],2)
        return min(min((v|(v<<n))>>i&U for i in range(n)) for v in (s,t))
    nbr=[(1<<((i-1)%n))|(1<<((i+1)%n)) for i in range(n)]
    def arcs(s):
        for i in range(n):
            j=(i+1)%n
            if not s&(1<<i|1<<j):
                yield (canonical((s&~nbr[i])|1<<i),canonical((s&~nbr[j])|1<<j))
    opts={}
    states=[{0}]
    for m in range(k+2):
        nxt=set()
        for s in states[m]:
            a=opts[s]=list(set(tuple(sorted(e)) for e in arcs(s)))
            nxt.update(t for e in a for t in e if t.bit_count()>m)
        states.append(nxt)
    D=10**5
    t={s:0 for s in states[k+2]}
    for m in range(k+1,-1,-1):
        for s in states[m]:t[s]=D
        change=True
        while change:
            change=False
            for s in states[m]:
                v=min((max(t[u]+1+(m==u.bit_count()) for u in e) for e in opts[s]),default=D)
                if v<t[s]:t[s]=v;change=True
    assert t[0]==D
    a={s:0 for s in states[k+1]}
    for m in range(k,-1,-1):
        for s in states[m]:
            a[s]=D
        change=True
        while change:
            change=False
            for s in states[m]:
                v=min((max(a[u]+1+(m==u.bit_count()) for u in e) for e in opts[s]),default=D)
                if v<a[s]:a[s]=v;change=True
    assert a[0]==(D if k==1 else k+3)
    print('k',k,'n',n,'states',len(opts),'T',a[0],'can force k+2 from k+1 states',sum(t[s]<D for s in states[k+1]),'/',len(states[k+1]),flush=True)
for k in range(1,10):run(k)
