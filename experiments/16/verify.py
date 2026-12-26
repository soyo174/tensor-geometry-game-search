"""运行 python verify.py。只用标准库。与 engine 同目录。"""
from pathlib import Path
from itertools import product,combinations
from functools import cache
from collections import Counter
import csv,json
import engine as e

base=Path(__file__).resolve().parent
def save(name,x):
    (base/name).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def colouring(edges,n):
    for k in range(1,n+1):
        if any(all(col[i]!=col[j] for i,j in edges) for col in product(range(k),repeat=n)):
            return k

def disclosure():
    # 逐个三元观察和二元观察例。用所有 4 个输入上的无标号分划枚举两张观察表。
    pairs=list(combinations(range(3),2))
    assert [colouring(E,3) for E in combinations(pairs,2)]==[2]*3
    assert colouring(pairs,3)==3
    P=[w for w in product(range(4),repeat=4) if w[0]==0 and
       all(w[j]<=1+max(w[:j]) for j in range(1,4))]
    count=0
    for U,V in product(P,repeat=2):
        E=[(i,j) for i,j in combinations(range(4),2) if U[i]==U[j] or V[i]==V[j]]
        assert colouring(E,4)==max(max(Counter(T).values()) for T in (U,V))
        count+=1
    return count

def code(n,d,a,b,s):
    # 首次编码、改写和末答使用三个真正分开的函数，询问只能经布尔接口获得答案。
    L=b+1
    r=e.up(n,a+b+1)
    book=[(j,v) for j in range(d) for v in range(n-s*int(j>0))]
    lists=[book[j:j+L] for j in range(0,len(book),L)]
    pos={name:k for k,lst in enumerate(lists) for name in lst}
    extra=[[] for _ in range(r)]
    groups={}
    for v in range(n):
        p=pos[0,v]
        if p>=r:
            p=(v-r*L)%r
            extra[p].append(v)
        groups[v]=p
    assert max(map(len,extra))<=a
    def encode(i,x):
        v=x[i]
        if (i,v) in pos:return v
        return n-s+(v-n+s)*r+groups[x[0]]
    def report(i,key):
        if (i,key) in pos:return key
        return n-s+(key-n+s)//r
    def rewrite(i,key,ask):
        if (i,key) in pos:return pos[i,key]
        p=(key-n+s)%r
        for value in extra[p]:
            if ask(0,value):return pos[0,value]
        return p
    def final(label,ask):
        for j,v in lists[label][:-1]:
            if ask(j,v):return j,v
        return lists[label][-1]
    counts=Counter()
    for x in product(range(n),repeat=d):
        for i in range(d):
            calls=[]
            def ask(j,v):
                calls.append((j,v))
                return x[j]==v
            key=encode(i,x)
            assert 0<=key<n+(r-1)*s
            v=report(i,key)
            assert v==x[i] and not calls
            tag=rewrite(i,key,ask)
            early=len(calls)
            assert v==x[i] and 0<=tag<len(lists) and early<=a
            calls.clear()
            j,w=final(tag,ask)
            assert x[j]==w and len(calls)<=b
            counts[early,len(calls)]+=1
    return {'s':s,'K1':n+(r-1)*s,'K2':len(lists),'cases':sum(counts.values()),
            'early_late_hist':{f'{p}/{q}':num for (p,q),num in sorted(counts.items())}}

# 不传入 A、不查询主动权符号。由见证的最坏支出反推出最少资金。
INF=10**6
@cache
def cash(c,K,h,B,z,d,r,g):
    if h<max(r,g):return INF
    if not h:return 0
    choices=(True,False) if r and d>0 else (r>0,)
    best=INF
    for active in choices:
        if active and K>=(10 if B else 8):continue
        worst=0
        for y in ([0,1,2] if B else [0,1]):
            branch=INF
            for x,u in product(range(y+1),range(3)):
                hit=int((10,8,6)[2-y+x]<=K)
                if active and not hit:continue
                rr=r-int(active)
                dd=(0 if not rr else (-1 if active else d-1))
                tail=cash(c,K,h-1,B-(y==2),u,dd,rr,max(0,g-hit))
                branch=min(branch,c*max(0,x-z)+u+tail)
            worst=max(worst,branch)
        best=min(best,worst)
    return best

def dual(c,K,h,A,B,z,d,r):
    return max((g for g in range(h+1) if cash(c,K,h,B,z,d,r,g)<=A),default=-1)

def verify_dynamic():
    C=Counter()
    for c,B,l in product(range(1,7),range(6),range(1,11)):
        cost=min(u+cash(c,6,l,B,u,-1,l,l) for u in range(3))
        assert cost==l+min(l,c*B)
        C['holds']+=1
    for c,A,B,z in product(range(1,7),range(13),range(6),range(3)):
        lo,mid,hi=e.price(c,A,B,z)
        assert lo==6 and hi==(10 if B else 8)
        assert mid==(10,8,6)[2-max(0,1+(B>0)-z-A//c)]
        assert sum(e.sign(c,K,A,B,z) for K in range(12))==hi+lo-2*mid
        C['prices']+=1
        if z:continue
        for K in (6,8):
            if e.sign(c,K,A,B,z)!=-1:continue
            bound=(A if not B else A//2) if K==6 else min(A,B-1)
            for d,r in product((1,2,3),range(1,7)):
                p=c,K,d+r,A,B,z,d,r
                got=e.solve(*p)
                assert (got>=0)==(r<=bound),(p,got,bound)
                assert got==dual(*p)
                C['reversal']+=1
    return dict(C)

def summarize(rows):
    adversary=[w for w in rows if w[5]<0]
    hist=lambda col: dict(sorted(Counter(w[9]-w[col] for w in adversary if w[col]>=0).items()))
    return {'n':len(rows),'possible_rounds':sum(w[2] for w in rows),
            'initial_sign':dict(sorted(Counter(w[5] for w in rows).items())),
            'scores':[sum(w[i] for w in rows) for i in (6,7,8,9)],
            'improved_on':[sum(w[9]>w[i] for w in rows) for i in (6,7,8)],
            'all_three_beaten':sum(w[9]>max(w[6:9]) for w in rows),
            'rev1_losses':hist(10),'rev2_losses':hist(11)}

def main():
    assert __debug__, '需要启用断言'
    assert e.COST==(10,8,6)
    tables=[]
    for b in range(3):
        all_s=[code(6,3,2-b,b,s) for s in range(7)]
        assert min(max(t['K1'],t['K2']) for t in all_s)==e.COST[b]
        tables.append(all_s)
    D=list(e.grid())
    assert len(D)==3240
    counts=verify_dynamic()
    certs=Counter()
    for c,K,h,A,B,sg,v0,v1,v2,f,g,j in D:
        for (d,r),v in zip([(0,0),(1,1),(1,2)],(f,g,j)):
            if v is None:continue
            p=c,K,h,A,B,0,d,r
            assert dual(*p)==v,(p,v,dual(*p))
            certs['cross_checks']+=1
            if v>=0:
                data=e.certificate(p)
                certs['policies']+=1
                certs['branches']+=sum(len(node['branches']) for node in data['records'])
    with (base/'sweep.csv').open('w',newline='',encoding='utf8') as f:
        writer=csv.writer(f)
        writer.writerow(['c','K','H','A','B','initial_sign','now','reserve_one','reserve_two','max_score','with_one','with_two'])
        writer.writerows(D)
    out=dict(prices=e.COST,two_signals=disclosure(),grid=summarize(D),
             by_K={k:summarize([row for row in D if row[1]==k]) for k in range(5,11)},
             counts=counts,certificates=dict(certs),codes=tables)
    save('checks.json',out)
    examples=[(3,6,3,4,2,0,1,2),(3,6,5,4,1,0,0,0),(3,6,5,4,1,0,1,2)]
    save('strategies.json',[e.certificate(p) for p in examples])
    print(json.dumps({k:v for k,v in out.items() if k not in ['codes']},ensure_ascii=False))
if __name__=='__main__':main()
