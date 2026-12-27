"""Check the star example. Enumerate every list, not a chosen response policy."""
from functools import lru_cache
import sys

def check(n):
    # 0..2=g,a,b. Consecutive triplets c_i, y_i, p_i start at 4; 3=p_-1.
    def c(i):return 4+3*i
    def p(i):return c(i)+2
    def x(i):return c(n+2)+2*(i-1)
    E=[(0,1),(1,2),(1,3)]
    A={0,3}
    V=5*n+10
    for i in range(n+2):
        E.extend([(c(i),c(i)+1),(c(i)+1,p(i-1)),(c(i)+1,p(i))])
        A.add(p(i))
        if 0<i<=n:
            E.extend([(c(i),x(i)),(x(i),x(i)+1)])
            A.add(x(i)+1)
    adj=[0]*V
    for i,j in E:
        adj[i]|=1<<j
        adj[j]|=1<<i
    assert len(E)==V-1 and max(z.bit_count() for z in adj)==3
    A=sum(1<<i for i in A)
    B=(1<<V)-1-A
    H=2*n+6
    costs=[2*d+(d>n) for d in range(n+3)]
    ref=[1]+[2+max(d for d,t in enumerate(costs) if t<h) for h in range(1,H+1)]
    assert B.bit_count()==3*n+6
    best=[99]*(H+1)
    common=99
    total=0
    q=B
    while True:
        T=q|1
        edges=[(i,j,(1<<i)|(1<<j)) for i,j in E if T>>i&1 and T>>j&1]
        @lru_cache(None)
        def solve(I,h):
            score=(I&T).bit_count()
            if h==0:return score
            ans=score
            for i,j,e in edges:
                if I&e:continue
                ans=max(ans,score+1)
                r=V
                for z in (i,j):
                    out=I&adj[z]
                    dt=1+out.bit_count()
                    if dt>=h:
                        r=-1
                        break
                    r=min(r,solve((I^out)|(1<<z),h-dt))
                ans=max(ans,r)
            return ans
        v=[solve(A,h) for h in range(H+1)]
        if q==B:assert v==ref
        assert all(s<=t for s,t in zip(v,ref))
        if v==ref:common=min(common,q.bit_count())
        for h in range(H+1):
            if v[h]==ref[h]:best[h]=min(best[h],q.bit_count())
        total+=solve.cache_info().currsize
        if not q:break
        q=(q-1)&B
    assert common==3*n+6 and best==[2*s-2 for s in ref]
    print(n,V,1<<B.bit_count(),total,ref,best,common,flush=True)
if __name__=='__main__':
    for j in range(1,int(sys.argv[1] if len(sys.argv)>1 else 2)+1):
        check(j)
