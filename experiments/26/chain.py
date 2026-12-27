"""Check the chain defense of paper 26.  End Y may appear or disappear without a core."""
# Each state stores held targets I, fee payments P, registered centers R,
# assigned connections M and special-mode K (0 pending, 1 waived, 2 locked).
# Every edge has positive cost. A shortest path per full state suffices.
# Run with "python -B chain.py". No external modules are needed.
from heapq import heappush, heappop

def one(m,rem):
    A,S,B,X,Y,W=([1<<(j*m+i) for i in range(m)] for j in range(6))
    rm=(S+B+X+Y+W)[rem] if rem is not None else 0
    assert rm not in B
    r=W.index(rm) if rm in W else -1
    roots={r,r+1}&set(range(m)) if r>=0 else set()
    arms=[[(X[i],i)]+([(Y[i-1],i-1)] if i else []) for i in range(m)]
    ordinary= sum(1<<i for i in range(m) if rm not in (X[i],Y[i],W[i]))
    n={p:0 for p in A+S+B+X+Y+W}
    for i in range(m):
        for x,y in [(A[i],S[i]),(X[i],B[i]),(Y[i],B[i]),(W[i],B[i]), *((A[i],p) for p,j in arms[i])]:
            n[x]|=y
            n[y]|=x
    fee=sum(S)+Y[-1]
    ini=(sum(B),0,0,0,0)
    D={ini:0}; q=[(0,ini)]
    best=[10**6,10**6]
    while q:
        L,st=heappop(q)
        if D[st]!=L:continue
        I,P,R,M,K=st
        sigma=2*m-I.bit_count()
        assert sigma>=0
        if sigma<=1:
            best[sigma]=min(best[sigma],L-5*m)
            assert L>=5*m+(-9 if sigma else int(rm!=0)),(m,rem,L,st)
        def post(s,l):
            if D.get(s,10**6)>l:
                D[s]=l
                heappush(q,(l,s))
        def get(z,reg=R,assign=M,lock=K):
            assert z!=rm and not (z&I)
            post((I&~n[z]|z,P|z&fee,reg,assign,lock),L+1+(I&n[z]).bit_count()+(5 if z&fee&~P else 0))
        # We allow removal of Y_m even when the actual core has no such move.
        if I&Y[-1]: post((I^Y[-1],P,R,M,K),L+1)
        elif rm!=Y[-1]:get(Y[-1])
        for i in range(m):
            if not I&B[i]:
                for z in (X[i],Y[i],W[i]):
                    if z!=rm and not I&z:
                        get(z if K==2 and i==r else B[i])
            if I&A[i]:continue
            for z,j in arms[i]+[(S[i],-1)]:
                if z==rm or I&z:continue
                if K==2 and i in roots:
                    get(z if j==r else A[i]);continue
                if rm==S[i]:get(z);continue
                if R&A[i]:get(A[i]);continue
                can=[t for p,t in arms[i] if p&I and ordinary&~M&(1<<t)]
                assert len(can)<=1
                if can:get(A[i],R|A[i],M|(1<<can[0]));continue
                if z==S[i]:get(z,R|A[i]);continue
                if r>=0 and j==r and not K:
                    get(z,lock=1 if any(S[t]&P for t in roots) else 2)
                else:get(z)
    return len(D),best

if __name__=='__main__':
    print('m, states, full L-5m for sigma=0 and 1, deleted min L-5m for sigma=0 and 1')
    for m in (1,2,3,4):
        x=[one(m,i) for i in [None]+list(range(m))+list(range(2*m,5*m))]
        print(m,sum(v for v,_ in x),x[0][1],min(a[0] for v,a in x[1:]),min(a[1] for v,a in x[1:]),flush=True)
