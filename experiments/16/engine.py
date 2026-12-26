"""公开排程博弈。所有状态和收益取整数，-1 仅表示承诺不可实现。"""
from functools import cache
from itertools import product

def up(n,m):
    return (n+m-1)//m

def need(n,d,a,b):
    r=up(n,a+b+1)
    return min(max(n+(r-1)*s,up(n*d-(d-1)*s,b+1)) for s in range(n+1))

COST=tuple(need(6,3,2-t,t) for t in range(3))

def compulsory(B):
    return range(2+int(B>0))

@cache
def replies(c,A,B,z,y):
    assert y in compulsory(B)
    out=[]
    for x in range(1+min(y,z+A//c)):
        rest=A-c*max(0,x-z)
        for u in range(min(2,rest)+1):
            out.append((x,u,2-y+x,rest-u,B-int(y==2)))
    return tuple(out)

@cache
def price(c,A,B,z):
    rows=[[COST[m[2]] for m in replies(c,A,B,z,y)] for y in compulsory(B)]
    return min(map(min,rows)),max(map(min,rows)),max(map(max,rows))

def sign(c,K,A,B,z):
    lo,mid,hi=price(c,A,B,z)
    return int(mid<=K<hi)-int(lo<=K<mid)

# 状态 (c,K,h,A,B,z,d,r)，r=0 无待履行承诺。d=-1 表示已开始连续兑现。
@cache
def solve(c,K,h,A,B,z,d=0,r=0):
    if r>h:return -1
    if not h:return 0
    if r and d>0:
        return max(solve(c,K,h,A,B,z,-1,r),perform(c,K,h,A,B,z,d,r))
    if r and sign(c,K,A,B,z)!=1:return -1
    return perform(c,K,h,A,B,z,d,r)

def options(c,K,h,A,B,z,d,r,y):
    active=bool(r and d<=0)
    left=r-int(active)
    for x,u,t,a,b in replies(c,A,B,z,y):
        hit=int(K>=COST[t])
        if active and not hit:continue
        nxt=(c,K,h-1,a,b,u,(-1 if active else d-1) if left else 0,left)
        val=solve(*nxt)
        if val>=0:yield (hit+val,hit,-x,-u,t,nxt)

def perform(c,K,h,A,B,z,d,r):
    return min(max((w[0] for w in options(c,K,h,A,B,z,d,r,y)),default=-1)
               for y in compulsory(B))

def moves(s):
    """输出单一可执行策略对每个对手行动的响应。先决定是否开始，不看当轮 y。"""
    c,K,h,A,B,z,d,r=s
    value=solve(*s)
    if not h or value<0:return []
    active=bool(r and (d<=0 or solve(c,K,h,A,B,z,-1,r)==value))
    ans=[]
    for y in compulsory(B):
        score,hit,nx,nu,t,nxt=max(options(c,K,h,A,B,z,-1 if active else d,r,y))
        ans.append(dict(y=y,x=-nx,u=-nu,t=t,hit=hit,next=nxt,score=score,
                        sign=sign(c,K,A,B,z),active=active))
    return ans

def certificate(s):
    # 对所有对手分支检查预算、时机、连续义务和得分。验证端不调用 replies 或 solve。
    if solve(*s)<0:raise ValueError('不可行')
    policy={}
    def generate(p):
        if p in policy or p[2]==0:return
        policy[p]=moves(p)
        for w in policy[p]:generate(w['next'])
    generate(s)
    @cache
    def replay(p):
        c,K,h,A,B,z,d,r=p
        if h==0:
            assert not r
            return 0
        answers=policy[p]
        assert [w['y'] for w in answers]==list(range(2+(B>0)))
        active=answers[0]['active']
        assert all(w['active']==active for w in answers)
        if r and d<=0:assert active
        if active:
            assert r and K<(10 if B else 8)
        scores=[]
        for w in answers:
            y,x,u=w['y'],w['x'],w['u']
            assert 0<=x<=y and 0<=u<=2
            a=A-c*max(0,x-z)-u
            assert a>=0 and B>=(y==2) and w['t']==2-y+x
            hit=int(K>=(10,8,6)[w['t']])
            assert w['hit']==hit and (not active or hit)
            r1=r-int(active)
            d1=0 if not r1 else (-1 if active else d-1)
            child=c,K,h-1,a,B-int(y==2),u,d1,r1
            assert w['next']==child
            scores.append(hit+replay(child))
            assert scores[-1]==w['score']
        return min(scores)
    assert replay(s)==solve(*s)
    return dict(state=s,value=replay(s),records=[dict(state=p,branches=v) for p,v in policy.items()])

@cache
def simple(c,K,h,A,B,z,method):
    """三种固定规则。能达标才补救，每轮仅补足所需的最少次数。"""
    if not h:return 0
    vals=[]
    for y in compulsory(B):
        row=replies(c,A,B,z,y)
        eligible=[x for x,u,t,a,b in row if K>=COST[t]]
        x=min(eligible,default=0)
        reserve={'now':0,'one':1,'two':2}[method] if h>1 else 0
        _,u,t,a,b=max((m for m in row if m[0]==x and m[1]<=reserve),key=lambda m:m[1])
        vals.append(int(K>=COST[t])+simple(c,K,h-1,a,b,u,method))
    return min(vals)

def grid():
    for c,K,h,A,B in product((2,3,4),(5,6,7,8,9,10),range(3,8),range(9),range(4)):
        p=(c,K,h,A,B,0)
        full=solve(*p,0,0)
        vals=[simple(*p,m) for m in ('now','one','two')]
        assert full>=max(vals)
        sg=sign(c,K,A,B,0)
        contracts=[solve(*p,1,r) if sg==-1 else None for r in (1,2)]
        yield (c,K,h,A,B,sg,*vals,full,*contracts)
