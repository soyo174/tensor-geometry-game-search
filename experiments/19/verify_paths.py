"""检查不重复的链更新序列。另给出全时域下界所用的整数参数。"""
from arena import bits,subs
from itertools import product
from pathlib import Path
from functools import cache
import json

def fib(n):
    a,b=0,1
    for _ in range(n):
        a,b=b,a+b
    return a

def width(k):
    return sum(min((1<<d)-1,1+d*fib(d+1)) for d in range(1,k))

def parameters(k):
    B=width(k)
    c=2*B
    return dict(k=k,B=B,c=c,H=k*(c+1)+1,order=(2<<k)-2)

def test(parent):
    d=len(parent)
    all_v=(1<<d)-1
    anc=[0]
    for i,p in enumerate(parent):
        anc.append(anc[p]|1<<i)
    compat={x:sum(y for y in bits(all_v) if anc[x.bit_length()]&y or anc[y.bit_length()]&x)
            for x in bits(all_v)}
    forb=[sum(1<<s for s in subs(x)) for x in range(all_v+1)]
    @cache
    def explore(i,m):
        # m 中的每一个比特代表已经出现过的链或其子集。放宽点名合法性。
        length=0
        visits=[0]*d
        for x in bits(all_v^i):
            nxt=(i&compat[x])|x
            if m>>nxt&1:
                continue
            ll,v=explore(nxt,m|forb[nxt])
            length=max(length,ll+1)
            for j in range(d):
                visits[j]=max(visits[j],v[j]+int(x==1<<j))
        return length,tuple(visits)
    L,V=explore(0,1)
    cnt=explore.cache_info().currsize
    explore.cache_clear()
    assert max(V)<=fib(d+1) and L<=min((1<<d)-1,d*fib(d+1))
    return L,max(V),cnt

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    results=[]
    for d in range(1,7):
        out=[test(par) for par in product(*[range(1+i) for i in range(d)])]
        rec=dict(d=d,forests=len(out),length=max(v[0] for v in out),visits=max(v[1] for v in out),
                 fib=fib(d+1),memo=sum(v[2] for v in out))
        print(rec,flush=True)
        results.append(rec)
    params=[parameters(k) for k in range(2,121)]
    print([p for p in params if p['k'] in [4,8,16,32,48,64,80,100,120]])
    print(next(p for p in params if p['order']>3*p['H']))
    Path(__file__).with_name('paths.json').write_text(
        json.dumps(dict(results=results,parameters=params),indent=2)+'\n',encoding='utf8',newline='\n')
