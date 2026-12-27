"""Local extension table for the H=6 obstruction. Run with Python 3.10+."""
from local_upper import graph,extend,two,clean,bits

def remove(h,d):
    return [sum(1<<(j-int(j>d)) for j in bits(h[i]) if j!=d)
            for i in range(len(h)) if i!=d]

def allowed(h,c):
    exclusive=[i for i in range(6) if i!=c]
    if not all(clean(remove(h,i)) for i in exclusive):return None
    ans=[]
    for p in range(64):
        H=extend(h,p)
        if all(not two(H,127^(1<<i)) and clean(remove(H,i)) for i in exclusive):
            ans.append(p)
    return ans

if __name__=="__main__":
    forms={"A":"02 03 14 15", "E":"02 03 12 14 15 24 25", "B":"02 03 04 12 14 15 24 25 34"}
    for label,name in forms.items():
        h=graph(6,name)
        assert two(h,63) and all(not two(h,63^(1<<i)) for i in range(6))
        for c in range(-1,6):
            P=allowed(h,c)
            if P is None:continue
            assert label!="A" and (label!="E" or c==2)
            assert P=={2:[55,63],4:[31,63]}.get(c,[63])
            print(label,"shared",c,"masks",P)



def keep(h,vertices):
    return [sum(1<<j for j,v in enumerate(vertices) if (h[u]>>v)&1) for u in vertices]

def check_pair():
    X=graph(6,"02 03 04 12 14 15 24 25 34")
    # Two extra nonadjacent vertices. For each omitted pair of X, test
    # whether the remaining six contain a two-safe or a switch strategy.
    from itertools import combinations,product
    kept=[[i for i in range(8) if i not in hole] for hole in combinations(range(6),2)]
    allowed=set()
    for p,q in product(range(64),repeat=2):
        H=extend(extend(X,p),q)
        for U in kept:
            R=keep(H,U)
            if two(R,63) or not clean(R):break
        else:allowed.add((p,q))
    small={0,4,16,20,63}
    assert allowed==set(product(small,repeat=2))-{(63,63)}
    for p in small-{63}:
        assert not clean(remove(extend(X,p),4))
    print("two-point profiles",len(allowed),"of 4096, all as stated")

if __name__=="__main__":check_pair()
