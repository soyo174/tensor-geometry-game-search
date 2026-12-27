"""K(5)<=26. All lookup checks use at most 8 vertices.
Use together with check_k5.py, in particular verify_shapes().
The bits of each row are edges in the complement graph."""
from itertools import combinations, combinations_with_replacement
from check_k5 import FAMILIES, bits, verify_shapes

def graph(n, name):
    h=[0]*n
    for s in name.split():
        i,j=map(int,s)
        h[i]|=1<<j
        h[j]|=1<<i
    return h

def extend(h,U):
    return [x|(((U>>i)&1)<<len(h)) for i,x in enumerate(h)]+[U]

def clash(h,S):
    return any(S & ~(h[i]|(1<<i)) for i in bits(S))

def centres(h,S):
    return sum(1<<i for i in bits(S) if clash(h,S&h[i]))

def two(h,S):
    return clash(h,centres(h,S))

def clean(h):
    for k in (5,6):
        for I in combinations(range(len(h)),k):
            S=sum(1<<i for i in I)
            F=centres(h,S)
            if not F or clash(h,F):continue
            if not any(h[i]&S&~F and F&~h[i] for i in bits(S&~F)):continue
            if all(clash(h,S^(1<<i)^(1<<j)) for i,j in combinations(I,2)):return False
    return True

def masks(h,c=-1):
    n=len(h)
    S=(1<<(n+1))-1
    Q=[];P=[]
    for U in range(1<<n):
        H=extend(h,U)
        if not clean(H):continue
        if not clash(h,U):Q.append(U)
        if all(not two(H,S^(1<<i)) for i in range(n) if i!=c):P.append(U)
    return Q,P

def main():
    verify_shapes()
    B=graph(6,FAMILIES[6][0])
    for c in range(-1,6):
        Q,P=masks(B,c)
        assert Q==[]
        assert P=={2:[55,63],4:[31,63]}.get(c,[63])
        print("B, shared",c,"Q",Q,"P",P)
    for name in FAMILIES[5]:
        Y=graph(5,name)
        Q,P=masks(Y)
        assert (Q,P) in [([0,4],[0,4,15,23,31]),([0,1,2,4,6,8,9,12,16,17,18],[0,31])]
        print(name,"Q",Q,"P",P)
        # Redundant direct verification of the hand argument for a 3-vertex
        # path u-x-v appended to Y. Only this optional test uses 8 vertices.
        for q in Q:
            for p,r in combinations_with_replacement(P,2):
                if clash(Y,p&r):continue
                H=extend(extend(extend(Y,q),p|32),r|32)
                assert not clean(H)

if __name__=="__main__":main()
