"""Structural certificate for the even example. Python 3.10+, no packages.
All edges below belong to the play graph. No search for a graph is needed.
"""
from itertools import combinations

labels = "L M A0 A1 U B0 B1 C0 C1 V D0 D1 R r l m a0 a1 u b0 b1 c0 c1 v d0 d1".split()
V = set(labels)
D_ROWS = [8633980, 8454128, 14971857, 14971825, 60756495, 66851339, 66851335, 60504590, 60503566, 67105279, 66851075, 66850947, 14929919, 67093391, 60764686, 66859523, 16020369, 15496081, 8646268, 8581104, 8515568, 42188396, 25411180, 8388607, 4255728, 2158576]
table = {
    "R": ("", "rubd", "", "LMVv"),
    "L": ("MC", "lubcd", "", "VRv"),
    "M": ("LA", "aubcd", "", "VRv"),
    "A": ("MABD", "mabd", "B", "Vv"),
    "U": ("BCD", "rlmc", "", "Vv"),
    "B": ("AUBCD", "rlma", "A", "V"),
    "C": ("LUBCD", "lmuc", "D", "Vv"),
    "V": ("D", "", "", "LMAUBCRrlmaucv"),
    "D": ("AUBCVD", "rlma", "C", ""),
}

def group(code):
    return {i for i in V if i[0] in code}

def fields(i):
    a,b,c,d = table[i[0].upper()]
    if i[0].islower():
        return a.swapcase(),b.swapcase(),c.swapcase(),d.swapcase()
    return a,b,c,d

def neighbours(i):
    a,b,_,_ = fields(i)
    M = group(a+b)-{i}
    if len(i)==2:
        partner = dict(A="B", B="A", C="D", D="C")[i[0].upper()]
        if i[0].islower():
            partner = partner.lower()
        M.remove(partner+str(1-int(i[1])))
    return M

N = {i:neighbours(i) for i in V}

def C(*args):
    return V-set(args)-set().union(*(N[t] for t in args))

def edges(S):
    return {frozenset((i,j)) for i,j in combinations(S,2) if i in N[j]}

def centres(S):
    return {i for i in S if edges(C(i)&S)}

def safe2(S):
    return bool(edges(centres(S)))

def masks(S):
    return sum(1<<k for k,v in enumerate(labels) if v in S)

def verify():
    for i in V:
        assert i not in N[i]
        assert all((i in N[j])==(j in N[i]) for j in V)
    assert [masks(C(i)) for i in labels]==D_ROWS
    assert len(edges(V))==138
    squares,second,first=set(),{},set()
    for i in V:
        _,_,u,v=fields(i)
        opposite=set()
        second[i]=set()
        for j in C(i):
            W=N[i]&N[j]
            for x,y in combinations(W,2):
                if y not in N[x]:
                    opposite.add(j)
                    squares.add(frozenset((i,j,x,y)))
            if safe2(C(i,j)):
                second[i].add(j)
        assert opposite==C(i)&group(u)
        assert second[i]==C(i)&group(v)
        if edges(second[i]):first.add(i)
    assert first==group("RVrv")
    assert edges(first)=={frozenset("Rr")}
    assert squares=={frozenset(group(q)) for q in ("AB","CD","ab","cd")}
    for Q in squares:
        assert all(len(N[x]&Q)%2==0 for x in V-Q)
    print("vertices",len(V),"edges",len(edges(V)),"compatible pairs",sum(map(lambda i:len(C(i)),V))//2)
    print("four cycles",sorted(masks(Q) for Q in squares),"odd incidences 0")
    print("first",sorted(first))
    for root in ("R","r"):
        f = (lambda s:s) if root=="R" else str.swapcase
        assert edges(second[root])=={frozenset(f("LM"))}
        for j,a,b,z,ready in [("L","A","B","U","AUVv"),("M","C","D","V","CVv")]:
            H=C(root,f(j))
            assert centres(H)==group(f(ready))
            assert edges(centres(H))=={frozenset(group(f(a)))}
            for k in range(2):
                final=C(root,f(j),f(a)+str(k))
                assert edges(final)=={frozenset([f(z),f(b)+str(1-k)])}
        Z=group(f("CDVb"))
        assert len(Z)==7 and safe2(group(f("CDV")))
        assert edges(Z)==edges(group(f("CDV")))|{frozenset(group(f("b")))}
        assert len(edges(group(f("VD"))))==3
        assert edges(group(f("C")))
        print("seven-point witness",masks(Z),sorted(Z))
    assert not (group("CDVb")&group("cdvB"))
    assert not edges(centres(C("R","A0")))
    assert centres(C("R","A0"))=={"L","B1","V","v"}
    print("all structural checks passed")

if __name__=="__main__":
    verify()
