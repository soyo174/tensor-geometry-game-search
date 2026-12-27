"""Small support certificate and independent checker. Python 3.10+, no packages."""
import itertools as it
from functools import lru_cache


H12 = [3708,4080,977,945,3983,523,519,2590,1566,511,275,147]
H26 = [67108476,67067888,59233233,59233201,67108751,8712715,8712711,8714782,8713758,67105279,59232531,59232403,16535551,67093489,60768255,66859005,16018975,15494687,65273855,8581651,8516115,42447379,25670163,8388607,4517407,2420255]

FAMILIES = {
 4: ["12 02 03 13"],
 5: ["13 02 12 04","12 04 03 14 23"],
 6: ["02 03 04 12 14 15 24 25 34"]
}
def bits(x):
    while x:
        t=x & -x
        yield t.bit_length()-1
        x-=t

def verify_shapes():
    # Exhaust labelled complement graphs on 4,5,6 vertices. Isomorphism
    # tested by explicit enumeration of all permutations of each template.
    for n in range(4,7):
        V=(1<<n)-1
        pairs=list(it.combinations(range(n),2))
        idx={tuple(sorted(p)):1<<k for k,p in enumerate(pairs)}
        templates={}
        for name in FAMILIES[n]:
            for p in it.permutations(range(n)):
                pattern=sum(idx[tuple(sorted((p[int(x)],p[int(y)])))] for x,y in name.split())
                assert templates.setdefault(pattern,name)==name
        cnt={s:0 for s in FAMILIES[n]}
        def split(S):
            return any(S & ~(h[i]|(1<<i)) for i in bits(S))
        def useful(S):
            return sum(1<<i for i in bits(S) if split(S&h[i]))
        def exchange(S):
            F=useful(S)
            if split(F):return False
            if not any(F&~h[i] and (S&~F)&h[i] for i in bits(S&~F)):return False
            return all(split(S^(1<<i)^(1<<j)) for i,j in it.combinations(bits(S),2))
        for mask in range(1<<len(pairs)):
            h=[0]*n
            for k in bits(mask):
                i,j=pairs[k]
                h[i]|=1<<j
                h[j]|=1<<i
            if not split(useful(V)):continue
            if any(split(useful(V^(1<<i))) for i in range(n)):continue
            if n>=5 and exchange(V):continue
            if n==6 and any(exchange(V^(1<<i)) for i in range(n)):continue
            cnt[templates[mask]]+=1
        print("s=2, n =",n,"labelled",cnt)
        assert sum(cnt.values())==len(templates)

def verify_graph(h,expected):
    # Work in the actual play graph, with no D5/D6 shortcuts.
    # rank-safe predecessors and maximum independent set per subset.
    n=len(h)
    V=(1<<n)-1
    G=[V^(1<<i)^h[i] for i in range(n)]
    for i in range(n):
        assert G[i] & ~V == 0 and not (G[i]>>i)&1
        assert all(G[j]>>i&1 for j in bits(G[i]))
    rank=bytearray(V+1)
    alpha=bytearray(V+1)
    def forced_pair(S,eligible):
        return any(G[i]&eligible for i in bits(S&eligible))
    def switch_path(S):
        # Reconstruct every possible first acquisition. A first endpoint i
        # can start a stable pair immediately when a safe edge remains.
        # Otherwise query any second edge. Its two replies must each
        # either keep i+j stable or allow replacing i by j and then
        # obtaining a second independent point in the last free round.
        possible=0
        for i in bits(S):
            U=S^(1<<i)
            if rank[U&~G[i]]:
                possible |= 1<<i
                continue
            candidates=U & ~G[i]
            for j in bits(U&G[i]):
                if rank[(S^(1<<j))&~G[j]]:
                    candidates|=1<<j
            if forced_pair(U,candidates):
                possible |= 1<<i
        return forced_pair(S,possible)
    v5increases=[]
    first_loss=[V]*n
    for S in range(1,V+1):
        i=(S&-S).bit_length()-1
        U=S^(1<<i)
        alpha[S]=max(alpha[U],1+alpha[U&~G[i]])
        t=0
        seen=[0]*5
        for i in bits(S):
            r=rank[(S^(1<<i))&~G[i]]
            if r>=5:raise AssertionError("rank exceeds certificate range")
            for k in range(r+1):
                if G[i]&seen[k]: t=max(t,k+1)
                seen[k]|=1<<i
        rank[S]=t
        tau=S.bit_count()-alpha[S]
        if (t>=4 and tau>=5) or (t==1 and tau>=3 and switch_path(S)):
            v5increases.append(S)
        if t>=3 and tau>=4:
            for x in bits(V^S):
                if first_loss[x].bit_count()>S.bit_count(): first_loss[x]=S
    assert rank[V]==expected
    assert all(rank[V^(1<<i)]<expected for i in range(n))
    if expected==4:
        assert v5increases==[V],v5increases[:6]
        assert all(S.bit_count()+2<=n for S in first_loss)
        print("other edge losses after adding an isolated edge", [S.bit_count()+2 for S in first_loss])
    else:
        assert not v5increases
    print("n",n,"subsets checked",V+1,"s",rank[V],"tau",n-alpha[V],"v5>v4",v5increases)

def verify_large():
    """Independent compressed certificate, no C++ or full subset table."""
    h=H26
    n=len(h)
    V=(1<<n)-1
    G=[V^(1<<i)^h[i] for i in range(n)]
    for i in range(n):
        assert G[i] & ~V == 0 and not (G[i]>>i)&1
        assert all(G[j]>>i&1 for j in bits(G[i]))
    @lru_cache(None)
    def rank(S):
        r=0
        for i in bits(S):
            for j in bits(S&G[i]&((1<<i)-1)):
                r=max(r,1+min(rank(S&h[i]),rank(S&h[j])))
        return r
    @lru_cache(None)
    def alpha(S):
        if S==0:return 0
        i=(S&-S).bit_length()-1
        return max(alpha(S^(1<<i)),1+alpha(S&h[i]))
    def tau(S):
        return S.bit_count()-alpha(S)
    assert rank(V)==4 and tau(V)==18
    assert all(rank(V^(1<<i))==3 for i in range(n))
    assert G[12]&(1<<13)
    assert all((h[i+12]>>(14*i))&4095==4095 for i in range(2))
    assert rank(4095)==rank(4095<<14)==3
    assert all((h[i]&4095)==(h[i+14]>>14)==H12[i] for i in range(12))
    masks=[36738,36988,72711]
    assert all(S.bit_count()==7 and rank(S)==3 and tau(S)>=4 for S in masks)
    assert masks[0]&masks[1]&masks[2]==0
    print("n=26 s",rank(V),"tau",tau(V),"all deletions rank 3, roots 12/13, three witness masks",masks)
    for r in (5,6):
        count=0
        for subset in it.combinations(range(n),r):
            count+=1
            S=sum(1<<i for i in subset)
            F=0
            for i in subset:
                T=S&h[i]
                if any(G[j]&T for j in bits(T)):
                    F|=1<<i
            if not F or any(G[i]&F for i in bits(F)):continue
            if not any(h[i]&S&~F and G[i]&F for i in bits(S&~F)):continue
            assert tau(S)<3,("switch obstruction",subset)
        print("n=26 checked",count,"subsets of size",r,"switches 0")

if __name__=="__main__":
    verify_shapes()
    verify_graph(H12,3)
    verify_large()
