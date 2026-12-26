"""匹配上的保证张量、两种方向、精确形变价格、稳定反先。仅需标准库。"""
from arena import Game,bits,bound
from math import comb
from pathlib import Path
from collections import Counter
import json

INF = float('inf')
HERE = Path(__file__).resolve().parent

def matching(m):
    return Game(2*m,[3 << (2*i) for i in range(m)])

def rank(rows):
    # 整数行消元，计算有理数域上的秩
    a = [list(v) for v in rows]
    i = 0
    for j in range(len(a[0])):
        pos = next((r for r in range(i,len(a)) if a[r][j]),None)
        if pos is None:
            continue
        a[i],a[pos] = a[pos],a[i]
        for r in range(i+1,len(a)):
            if a[r][j]:
                u,v = a[i][j],a[r][j]
                a[r] = [u*x-v*y for x,y in zip(a[r],a[i])]
        i+=1
    return i

def tensors():
    n = 0
    for m in range(1,9):
        M = 2*m
        pairs = [3<<(2*i) for i in range(m)]
        vals = [sum((e&s)==e for e in pairs) for s in range(1<<M)]
        for h in range(1,m+1):
            u = [min(h,t) for t in vals]
            for i in range(M):
                for s in range(1<<M):
                    if s & (1<<i):
                        u[s] -= u[s^(1<<i)]
            for s,x in enumerate(u):
                c = vals[s]
                w = 0
                if 2*c==s.bit_count():
                    if c==1:
                        w=1
                    elif c>h:
                        w=(-1)**(c-h)*comb(c-2,h-1)
                assert x==w,(h,m,s,x,w)
                n+=1
    split=[]
    for m in range(1,8):
        r = rank([[int(bool(a&b)) for b in range(1<<m)] for a in range(1<<m)])
        assert r==2**m-1
        split.append(r)
    local=[]
    for h in range(1,17):
        r = rank([[min(h,i+j) for i in range(h+1)] for j in range(h+1)])
        assert r==h+1
        local.append(r)
    return dict(coefficients=n,split_ranks=split,pair_ranks=local)


def price(n,m,h):
    return 2**(n-2*m+1)*sum(comb(m-1,j)*3**(m-1-j) for j in range(h,m))

def directions(g,val,h,a,ct):
    p,q = len(g.inside[a]),len(g.inside[g.V^a])
    num = p or q
    for s,score in enumerate(val[h][a]):
        r,b = len(g.inside[a&s]),len(g.inside[s&~a])
        assert score == (a&s).bit_count()-min(h,r)+min(max(h-p,0),b)
        ct['value']+=1
    signs = {}
    for t in g.child[a]:
        d = [y-x for x,y in zip(val[h][a],val[h-1][t])]
        gain = min((s.bit_count() for s,x in enumerate(d) if x>0),default=g.n+1)
        loss = min((s.bit_count() for s,x in enumerate(d) if x<0),default=g.n+1)
        signs[t] = gain,loss
        if t==a:
            continue
        if p and any((a^t)&e for e in g.inside[a]):
            d = [-x for x in d]
        elif p or (a&t)!=a:
            continue
        assert num and -min(d)==int(num>h)
        assert sum(max(-x,0) for x in d)==price(g.n,num,h)
        ct['price']+=1
    for k in range(1,g.n+1):
        pp = {t for t,(x,y) in signs.items() if x<=k<y}
        qq = {t for t,(x,y) in signs.items() if y<=k<x}
        pa = len(pp)<len(signs) and g.plus(a,pp)
        qa = len(qq)<len(signs) and not g.plus(a,set(signs)-qq)
        want = (-1 if p else int(q>0)) if num<=h or k<2*h else 0
        assert not(pa and qa) and int(pa)-int(qa)==want
        ct['signs']+=1

def formula(g,h,a,r,w):
    p,q,m = len(g.inside[a]),len(g.inside[g.V^a]),len(g.E)
    extra = max(0,r-q)
    D=p+extra
    if r>m or h<D+r:
        return None
    base=0
    optional=[]
    for e in g.E:
        z=sorted(w[x] for x in bits(e&a))
        if len(z)==2:
            base+=z[0]
        if z:
            optional.append(z[-1])
    W=base+sum(sorted(optional)[:extra])
    L=r*int(p+q>h)
    return (D,W,L,D+W+L)

def reversal(g,H,val,w,ct):
    # 四次极大极小分别按准备轮数、交出费用、兑现期损失、三项之和计价。
    # 兑现时必须严格增加单点，不得留下甲的内部边。
    states=g.states
    prices = {(h,a,t):max(x-y for x,y in zip(val[h][a],val[h-1][t]))
              for h in range(1,H+1) for a in states for t in g.child[a]}
    charge = {(a,t):sum(w[x] for x in bits(a&~t)) for a in states for t in g.child[a]}
    for goal in range(1,len(g.E)+2):
        best={}
        for metric in range(4):
            fin = [[0 if not g.inside[a] else INF for a in states] for h in range(H+1)]
            for _ in range(goal):
                new=[[INF]*len(states) for h in range(H+1)]
                for h in range(1,H+1):
                    for a in states:
                        if g.inside[a]:
                            continue
                        pay={t:(fin[h-1][t]+(prices[h,a,t] if metric in (2,3) else 0)
                                if a!=t and (a&t)==a and not g.inside[t] else INF)
                             for t in g.child[a]}
                        new[h][a]=g.worst_cost(a,pay)
                fin=new
            for h in range(1,H+1):
                for a in states:
                    pay={t:fin[h-1][t]+int(metric in (0,3))+(charge[a,t] if metric in (1,3) else 0)
                         for t in g.child[a]}
                    fin[h][a]=min(fin[h][a],g.worst_cost(a,pay))
                    best.setdefault((h,a),[]).append(fin[h][a])
        for (h,a),record in best.items():
            pred=formula(g,h,a,goal,w)
            assert tuple(record)==(pred if pred else (INF,)*4),(h,a,goal,record,pred)
            ct['counter_cases']+=1
            ct['feasible']+=pred is not None
            if 0<len(g.inside[a])<=h:
                ct['initial_Q']+=1
                if pred:
                    ct['Q_strict' if not pred[2] else 'Q_positive_loss']+=1


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    raw=tensors()
    ct=Counter()
    for m in range(1,5):
        H=8
        g=matching(m)
        val=g.evaluate(H)
        for h in range(1,H+1):
            for a in g.states:
                directions(g,val,h,a,ct)
        w={x:1+(7*i+3)%11 for i,x in enumerate(bits(g.V))}
        reversal(g,H,val,w,ct)
        print('m',m,dict(ct),flush=True)
    raw['checks']=dict(ct)
    raw['upper']=[bound(h) for h in range(1,9)]
    (HERE/'matching.json').write_text(json.dumps(raw,indent=2)+'\n',encoding='utf8',newline='\n')
    print(raw)
