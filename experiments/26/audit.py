"""Verify the 40 labels and the 10 attacking leaves, without a solver.
Reads labels.csv and certificate.json only. Python 3.10+, no packages.
"""
import csv
import json
from itertools import combinations

names="c1 c2 c3 t1 t2 t3 u1 L1 R1 w1 u2 L2 R2 w2".split()
V=set(names)
fees=dict(zip(names,[14,1,13,15,13,16,0,0,0,0,0,5,5,2]))
E=[set(w.split("-")) for w in
   "c1-t1 c2-t2 c3-t3 c1-L1 L1-u1 u1-R1 R1-c2 u1-w1 c2-L2 L2-u2 u2-R2 R2-c3 u2-w2".split()]
A={"u1","u2"}
P=A|{"c1","c2","c3"}
assert all(len(e&P)==1 for e in E)
def N(H):
    return set().union(*(e-H for e in E if e&H))
def cost(W):
    return sum(fees[x] for x in W)
def step(state,x):
    H,D,t=state
    if x is None:
        assert 'c2' in H
        return H-{'c2'},D,t+1
    assert x not in H
    out=N({x})&H
    return H-out|{x},D|{x},t+1+len(out)+cost({x}-D)

def decode(i):
    assert 0<=i<16384
    return {x for j,x in enumerate(names) if i>>j&1}

def attack(st,node,path=""):
    H,D,t=st
    if not node:
        assert len(H)==4 and t<=28
        print(path,t,*sorted(H))
        return [t]
    x,y,l,r=node
    assert {x,y} in E and not {x,y}&H
    return attack(step(st,x),l,path+"0")+attack(step(st,y),r,path+"1")

def valid(st,b):
    H,D,t=st
    assert not H&N(H)
    return len(H)<=5 and (len(H)<5 or t>=38) and (len(H)<4 or t>=b)

def fallback(st,b):
    # For each set of first gains in the five-element cover, even the best
    # possible number of retained vertices and its earliest time are safe.
    H,D,t=st
    for n in range(1+len(P-H)):
        for seq in combinations(P-H,n):
            U=set(seq)
            dropped=H&N(U)
            f=t+n+len(dropped)+cost(U-D)
            if not valid((H-dropped|U,D|U,f),b):
                return False
    return True

with open("certificate.json",encoding="ascii") as f:
    record=json.load(f)
with open("labels.csv",encoding="ascii") as f:
    rows=list(csv.DictReader(f))
assert len(rows)==40
times=attack((A,A,0),record["attack"])
assert len(times)==10 and max(times)==28
print("omission, records, actions, external, table_hits, fallback_hits")
total=[0]*5
for i,omission in enumerate("full t1 t2 t3 L1 R1 w1 L2 R2 w2".split()):
    b=28+(i>0)
    states=[]
    for row in rows:
        assert 0<int(row["cases_hex"],16)<1024
        if int(row["cases_hex"],16)>>i&1:
            H=decode(int(row["held"]))
            D=H|decode(int(row["past"]))
            t=int(row["time"])
            assert not D&{omission} and valid((H,D,t),b) and t>=cost(D)
            states.append((H,D,t))
    assert (A,A,0) in states
    def key(H,D,t):
        return (frozenset(H),frozenset(x for x in D if fees[x]>0),t)
    assert {key(*s) for s in states}=={key(decode(h),decode(d),t) for h,d,t in record["defense"][omission]}
    def reason(st):
        H,D,t=st
        if any(H==K and t>=u+cost(D-F) for K,F,u in states):
            assert valid(st,b)
            return 1
        if fallback(st,b):
            return 2
        return 3

    count=[len(states),0,0,0,0]
    for st in states:
        H=st[0]
        work=[e for e in E if e.isdisjoint(H|{omission})]
        if 'c2' in H:
            work.append({None})
            count[2]+=1
        for e in work:
            why=min(reason(step(st,z)) for z in e)
            assert why<3,(omission,st,e)
            count[1]+=1
            count[2+why]+=1
    print(omission,*count)
    total=[x+y for x,y in zip(total,count)]
print("total",*total)
assert total[0]==214
print("all rows passed")
