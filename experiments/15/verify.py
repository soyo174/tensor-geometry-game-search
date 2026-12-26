"""第十五稿的有限复核。Python 3.10+，仅用标准库。"""
from pathlib import Path
from fractions import Fraction as F
from itertools import product, combinations
from functools import lru_cache
from math import ceil, comb
from collections import defaultdict
import json
OUT=Path(__file__).resolve().parent
results={}

def subsets(n):
    for size in range(n+1):
        for ss in combinations(range(n), size):
            yield sum(1<<j for j in ss)

def grid(n,d):
    # 给每个真实输入编号。直接从逐项验收真值表求最少覆盖，枚举末层所有输出子集。
    X=list(product(range(n),repeat=d))
    whole=(1<<len(X))-1
    hit=[sum(1<<i for i,x in enumerate(X) if x[j]==v)
         for j in range(d) for v in range(n)]
    masks=sorted(range(1<<(n*d)),key=int.bit_count)
    union=[0]*len(masks)
    for A in masks[1:]:
        j=A&-A
        union[A]=union[A^j]|hit[j.bit_length()-1]
    frontier={};valid=0;tested=0
    for A in masks:
        if union[A]!=whole:continue
        valid+=1
        best=[len(X)+1]*len(hit)
        B=A
        while B:
            # 对每个第一轮问题 (i,v)，复核 B 中末层行动的通过集合能否覆盖该切片
            U=union[B];cost=B.bit_count();tested+=1
            for h,target in enumerate(hit):
                if cost<best[h] and U & target == target:best[h]=cost
            B=(B-1)&A
        first=max(sum(best[i*n:i*n+n]) for i in range(d))
        count=A.bit_count()
        frontier[count]=min(frontier.get(count,len(X)+1),first)
    exact=min(max(t,f) for t,f in frontier.items())
    expect=min(max(n+(n-1)*s,d*n-(d-1)*s) for s in range(n+1))
    assert exact==expect
    assert set(frontier)==set(range(n,d*n+1))
    for t,f in frontier.items():assert f==n+(n-1)*ceil((n*d-t)/(d-1))
    return dict(n=n,d=d,候选末表数=len(masks),可覆盖末表数=valid,末表子集检查数=tested,全边界=frontier,峰值=exact)

def direct_2x2():
    # 不用集合覆盖。枚举第一次写入的编号映射、第二次改写和末答。
    X=list(product(range(2),repeat=2))
    def possible(k):
        batches=[]
        for f in range(2):
            legal=set()
            for u in product(range(k),repeat=4):
                if any(u[a]==u[b] and X[a][f]!=X[b][f] for a in range(4) for b in range(a)): continue
                for update in product(range(k),repeat=k):
                    legal.add(tuple(update[h] for h in u))
            batches.append(legal)
        for outs in product(X,repeat=k):
            if all(any(all(x[outs[j][0]]==outs[j][1] for x,j in zip(X,p)) for p in group) for group in batches):
                return True
        return False
    out=[possible(k) for k in (1,2,3)]
    assert out==[False,False,True]
    return out

def posterior(mu,weights):
    a=[p*q for p,q in zip(mu,weights)]
    if not sum(a):return None
    return tuple(x/sum(a) for x in a)
def check_masses():
    start=(F(1,3),)*3
    y=[(F(1,3),F(2,3),F(2,3)),(F(2,3),F(1,3),F(1,3))]
    x=posterior(start,y[1])
    assert x==(F(1,2),F(1,4),F(1,4))
    assert posterior(x,y[0])==start
    # 比较只观察公开信号并筛通过，与还额外知道实际私人读值的两条分布
    public=posterior(x,(1,0,1));private=posterior(x,(1,0,0))
    assert public==(F(2,3),0,F(1,3)) and private==(1,0,0)
    # 所有 0..k 长度的观测。给定 j,k，归一化权重仅由 2j-k 决定
    dist={start:1};rows=[]
    for k in range(17):
        assert sum(dist.values())==2**k and len(dist)==k+1
        for j in range(k+1):
            z=F(2)**(2*j-k)
            v=(z/(z+2),1/(z+2),1/(z+2))
            assert dist[v]==comb(k,j)
        rows.append([k,2**k,len(dist)])
        new=defaultdict(int)
        for v,count in dist.items():
            for w in y:new[posterior(v,w)]+=count
        dist=new
    # 一个条件预测维数，指数多概率标签
    p={F(1,2)}
    for k in range(13):
        assert len(p)==2**k and p=={F(2*j+1,2**(k+1)) for j in range(2**k)}
        p={(q+b)/2 for q in p for b in [0,1]}
    return dict(先验=list(map(str,start)),公开筛选=list(map(str,public)),私人筛选=list(map(str,private)),长度与历史数及后验数=rows,二状态标签在第12轮=4096)

def quotient_check():
    # 观测 1/0、私读相等性、掩码筛选。同一个后验的三类运算完全一致。
    obs=[tuple(F(1+(i==j),3) for i in range(4)) for j in [1,2,3]]
    obs+= [tuple(1-v for v in x) for x in obs]
    obs+= [tuple(F(d>>j&1) for j in range(4)) for d in range(1,15)]
    start=(F(1,4),)*4
    def code(v):
        a=next(p for p in v if p)
        return tuple(None if not p else (p/a).numerator.bit_length()-(p/a).denominator.bit_length() for p in v)
    seen={code(start):start};layer={start}
    steps=0
    for t in range(5):
        nxt=set()
        for u in layer:
            for w in obs:
                v=posterior(u,w)
                if v is None: continue
                k=code(v);active=[i for i in range(4) if v[i]]
                ij=active[0]
                assert all(k[i]==code(u)[i]-code(u)[ij]+code(w)[i]-code(w)[ij] for i in active)
                assert seen.setdefault(k,v)==v
                steps+=1;nxt.add(v)
        layer=nxt
    return dict(遍历转移=steps,不同后验=len(seen),末层后验=len(layer))

def terminal_solver():
    # 三通道固定终局。逐一尝试 g、a、三种读取及全部读值分支。
    X=tuple(range(3))
    def loss(x,g,a):
        return 2 if x==g else int(a!=(x+g)%3)
    @lru_cache(None)
    def trees(D,b):
        # 每份记录给出 (最坏损失,记录条数)，保留所有不同取值，不调用正文的最少叶公式
        values={(max(loss(x,g,a) for x in D),1) for g,a in product(X,repeat=2)}
        if b:
            for j in X:
                u=tuple(x for x in D if x!=j);v=tuple(x for x in D if x==j)
                if not u or not v:continue
                for (e1,c1),(e2,c2) in product(trees(u,b-1),trees(v,b-1)):
                    values.add((max(e1,e2),1+c1+c2))
        return values
    res=[[min((w for e,w in trees(X,b) if e<=L),default=None) for L in range(3)] for b in range(3)]
    assert res==[[None,None,1],[None,3,1],[5,3,1]]
    return res
def planning(thresholds):
    # 每次前缀收一条分支记录。未被读取的外部信号无需另建私人节点。
    def count_tree(k):
        if k==0:return 0,1
        a,b=count_tree(k-1);c,d=count_tree(k-1)
        return a+c+1,b+d
    ans=[];checked=0
    for k in (2,4,6,8,10,12,16):
        xy=[count_tree(k)]
        for mass in [True,False]:
            cur={0};inner=0
            for _ in range(k):
                inner+=len(cur)
                cur={x+b if mass else 0 for x in cur for b in [0,1]}
            xy.append((inner,len(cur)))
        assert xy==[(2**k-1,2**k),(k*(k+1)//2,k+1),(k,1)]
        W=[[i+j*t for t in thresholds[2]] for i,j in xy]
        ans.append(dict(k=k,前缀与末表=xy,各档总条数=W))
        for b in (0,1,2):
            curves=[]
            for i,j in xy:
                # 允许零开销默认保底，阈值 0 和 1 才需要付费
                curves.append([i+j*t if t is not None else 10**9 for t in thresholds[b][:2]])
            A=max(W[0])
            values=[]
            for row in curves:
                ranks=[min([e for e,x in enumerate(row) if x<=s]+[2]) for s in range(A+1)]
                values.append(ranks)
            for i,j in [(0,1),(1,2),(0,2)]:
                gain=sum(u-v for u,v in zip(values[i],values[j]))
                area=sum(min(A+1,x)-min(A+1,y) for x,y in zip(curves[i],curves[j]))
                assert gain==area and all(u>=v for u,v in zip(values[i],values[j]))
                checked+=A+1
            if k==10:
                if b==2:assert [z[100] for z in values]==[2,1,0]
                if b==1:assert [z[100] for z in values]==[2,1,1]
    return dict(明细=ans,预算与曲线对检查数=checked)

def general_tensor():
    # 含失败、读值、公布和改变后继的有限核。直接形成全部后缀列，再与压缩递推对比。
    from random import Random
    rng=Random(170025)
    def dot(x,y):return sum(a*b for a,b in zip(x,y))
    def project(x,J):return tuple(dot(x,y) for y in J)
    def basis(V):
        piv={};picked=[]
        for row in V:
            r=list(row)
            for i,s in piv.items():
                v=r[i];r=[a-v*b for a,b in zip(r,s)]
            if any(r):
                i=next(i for i,v in enumerate(r) if v)
                piv[i]=[F(a,r[i]) for a in r];picked.append(row)
        return picked
    histories=tests=0;reductions=0
    for trial in range(24):
        m=3;horizon=3
        one=(F(1),)*m
        # 两个决策，每种两个非失败结果及一个吸收失败
        M={}
        for t in range(horizon):
            for a in [0,1]:
                for s in range(m):
                    w=[rng.randrange(3) for _ in range(2*m+1)]
                    if a==0:
                        w=[int(i==(int(s==trial%3)*m+s)) for i in range(2*m+1)]
                    elif trial%4==0:
                        w=[int(i==s) for i in range(2*m+1)]
                    if not sum(w):w[0]=1
                    M[t,a,s]=[F(v,sum(w)) for v in w]
        R=[{tuple(F(i+1,6) for i in range(m))}]
        for t in range(horizon):
            layer=set()
            for p in R[-1]:
                for a,y in product(range(2),repeat=2):
                    q=tuple(dot(p,[M[t,a,s][y*m+j] for s in range(m)]) for j in range(m))
                    if sum(q):layer.add(tuple(e/sum(q) for e in q))
            R.append(layer)
        V=[one];B=[one]
        def push(vec,t,a,y):
            return tuple(dot(M[t,a,s][y*m:(y+1)*m],vec) for s in range(m))
        for t in reversed(range(horizon)):
            bot=[tuple(M[t,a,s][-1] for s in range(m)) for a in (0,1)]
            def back(C):
                return [one]+bot+[push(f,t,a,y) for f in C for a,y in product(range(2),repeat=2)]
            V=back(V);B=back(B)
            R0=basis(R[t])
            T=[tuple(dot(p,f) for p in R0) for f in B]
            chosen=basis(T);B=[B[T.index(c)] for c in chosen]
            assert len(B)==len(basis([project(p,V) for p in R[t]]))
            # 在独立的行上求出恢复全部列的系数。用各真实先验再进行域上精确比较。
            small=basis([project(p,B) for p in R0])
            lookup={project(p,B):project(p,V) for p in R0}
            size=len(small)
            aug=[list(z)+list(lookup[z]) for z in small]
            for j in range(size):
                k=next(i for i in range(j,size) if aug[i][j])
                aug[j],aug[k]=aug[k],aug[j]
                scale=aug[j][j];aug[j]=[a/scale for a in aug[j]]
                for i in range(size):
                    if i==j:continue
                    scale=aug[i][j];aug[i]=[c-scale*b for c,b in zip(aug[i],aug[j])]
            restore=list(zip(*(z[size:] for z in aug)))
            classes={}
            for p in R[t]:
                short=project(p,B)
                long=project(p,V)
                assert project(short,restore)==long
                assert classes.setdefault(short,long)==long
                histories+=1;tests+=len(V)
            reductions+=len(R[t])-len(classes)
    return dict(有理小模型数=24,各层不同先验累计=histories,逐项检验数=tests,合并的多余记录=reductions)


def changing_state():
    # 真实状态随可见结果重排或合并。两种更新分别维护当前状态和初始参数。
    X=range(3);start=(F(1,3),)*3
    def force(y,g):
        return tuple(((s+1)%3 if y else min(s,1)) for s in g)
    def rec(mu,g,p,t):
        nonlocal count
        assert tuple(sum((mu[i] for i in X if g[i]==j),F(0)) for j in X)==p
        if t==6:return
        for a in range(2):
            for y in [0,1]:
                w=tuple(F(2 if ((j==a)==bool(y)) else 1,3) for j in X)
                w0=tuple(w[g[i]] for i in X)
                assert sum(x*y for x,y in zip(mu,w0))==sum(x*y for x,y in zip(p,w))
                nxt=posterior(p,w);v=force(y,X)
                pnew=tuple(sum((nxt[j] for j in X if v[j]==s),F(0)) for s in X)
                rec(posterior(mu,w0),force(y,g),pnew,t+1)
                count+=1
    count=0;rec(start,tuple(X),start,0)
    assert count==sum(4**k for k in range(1,7))
    return dict(深度=6,核验边数=count)

if __name__=='__main__':
    results['确定映射']=changing_state()
    results['有限核']=general_tensor()
    results['条件更新']=check_masses()
    results['支撑收缩']=quotient_check()
    results['连续记忆']=[grid(n,d) for n,d in [(2,2),(3,2),(4,2),(2,3),(3,3),(4,3),(2,4),(3,4)]]
    results['二乘二直接控制器']=direct_2x2()
    results['末表']=terminal_solver()
    results['预算']=planning(results['末表'])
    txt=json.dumps(results,ensure_ascii=False,indent=2)
    (OUT/'checks.json').write_text(txt+'\n',encoding='utf8')
    print(txt)
