"""Compare one common list with the shortest list chosen for each deadline."""
import csv
from collections import Counter
with open("all.csv",encoding="ascii") as f:
    data=list(csv.DictReader(f))
V=[tuple(1000 if int(r[c])<0 else int(r[c]) for c in ("v3","v4","v5")) for r in data]
def subsets(a):
    t=a
    while True:
        yield t
        if t==0:return
        t=(t-1)&a
def shortest(a,indices):
    return min((s.bit_count(),s) for s in subsets(a) if all(V[s][i]==V[a][i] for i in indices))
def gap(a):
    d=[shortest(a,[j]) for j in range(3)]
    common=shortest(a,range(3))
    return common[0]-max(x[0] for x in d),common,d
if __name__=="__main__":
    g=[gap(i) for i in range(len(data))]
    print("difference counts",sorted(Counter(r[0] for r in g).items()))
    for j in range(1,max(r[0] for r in g)+1):
        a=min((i for i in range(4096) if g[i][0]==j),key=lambda i:(i.bit_count(),i))
        print(a,V[a],g[a])
    print("full",V[-1],g[-1])
