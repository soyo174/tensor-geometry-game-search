"""独立枚举等值查询树的成功集合，并对全部本次测试的末层容量求最优第一容量。"""
from itertools import product,combinations
from functools import reduce
from operator import or_
from pathlib import Path
import json

def divup(a,b):
    return (a+b-1)//b

def maximal(masks):
    keep=[]
    for a in sorted(masks,key=int.bit_count,reverse=True):
        if all(a & b != a for b in keep):
            keep.append(a)
    return sorted(keep)

def next_layer(tests,old):
    # 查询树可随上一问的结果自由选择左右子树，包含提前停止。
    candidate=set(old)
    for e in tests:
        for yes,no in product(old,repeat=2):
            candidate.add((e & yes) | (no & ~e))
    return maximal(candidate)

def first_cost(A,tests,n,d,early):
    # 早问的每个叶子只选一个第二编号。先生成所有非支配的早问树。
    usable=A
    for depth in range(early):
        usable=next_layer(tests,usable)
    def min_cover(slice_):
        # 枚举联合成功域，第一次盖住整片时的步数是最小子覆盖大小。
        parts=maximal({U & slice_ for U in usable})
        layer=[0]
        for k in range(1,len(A)+1):
            options={x | p for x in layer for p in parts}
            if slice_ in options:return k
            layer=maximal(options)
        raise AssertionError("完整的末表必能覆盖每一片")
    return max(sum(min_cover(E) for E in tests[i*n:i*n+n]) for i in range(d))

def minimum_width(lib,tests,n,d,full,cap,early):
    ans=[]
    count=0
    best=None
    for k in range(1,cap+1):
        if best!=n:
            for A in combinations(lib,k):
                count+=1
                if reduce(or_,A)!=full:continue
                cost=first_cost(A,tests,n,d,early)
                if best is None or cost<best:best=cost
                # 给定指令，第一次至少能区分 n 个值。以后允许更多树时已达下界。
                if best==n:break
        ans.append(best)
    return ans,count

def claimed(n,d,early,late,k2):
    width=late+1
    if k2*width<n:return None
    r=divup(n,early+late+1)
    s=divup(max(0,n*d-k2*width),d-1)
    return n+(r-1)*s

def run(n,d):
    X=list(product(range(1,n+1),repeat=d))
    full=(1<<len(X))-1
    tests=[sum(1<<k for k,x in enumerate(X) if x[j]==v) for j in range(d) for v in range(1,n+1)]
    library=tests
    rows=[]
    for late in range(n):
        if late:library=next_layer(tests,library)
        for early in range(n-late):
            front,visits=minimum_width(library,tests,n,d,full,n*d,early)
            predicted=[claimed(n,d,early,late,k) for k in range(1,n*d+1)]
            assert front==predicted,(n,d,early,late,front,predicted)
            peak=min(max(k,x) for k,x in enumerate(front,1) if x)
            rows.append(dict(n=n,d=d,early=early,late=late,non_dominated=len(library),checked_families=visits,K1_for_K2_from_1=front,K_peak=peak))
    return rows

def explicit_example():
    # i 和坐标都按 1,2,3 编号。第一编码期可看到原资料，下一次只用记忆编号。
    books=[[(1,1),(1,2)],[(1,3),(2,1)],[(2,2),(3,1)],[(3,2)]]
    def encode(i,x):
        if i==1 or x[i-1]<3:return x[i-1]
        return 3+int(x[0]==3)
    def first_and_recode(i,z):
        table={1:[(1,0),(2,0),(3,1)],2:[(1,1),(2,2),(3,0),(3,1)],3:[(1,2),(2,3),(3,0),(3,1)]}
        return table[i][z-1]
    def last(z,is_equal):
        A=books[z]
        if len(A)==1:return A[0]
        return A[0] if is_equal(*A[0]) else A[1]
    cases=0
    for x in product([1,2,3],repeat=3):
        for i in (1,2,3):
            v,z=first_and_recode(i,encode(i,x))
            assert v==x[i-1]
            j,w=last(z,lambda j,t:x[j-1]==t)
            assert x[j-1]==w
            cases+=1
    return cases

if __name__=='__main__':
    pairs=[(2,2),(2,3),(2,4),(3,2),(3,3),(4,2)]
    rows=[row for n,d in pairs for row in run(n,d)]
    res=dict(cases=explicit_example(),series=len(rows),capacity_combinations=sum(len(row['K1_for_K2_from_1']) for row in rows),
             checked_families=sum(row['checked_families'] for row in rows),rows=rows)
    print(json.dumps(res,ensure_ascii=False))
    Path(__file__).with_name('results.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
