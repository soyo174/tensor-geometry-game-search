"""23 点四轮。对目标按树对称性压缩，对行动完整逆推。每一位是一份独立目标。"""
from arena import bits
from itertools import combinations,combinations_with_replacement
from functools import cache
from pathlib import Path
from math import factorial,comb
from collections import Counter
import json

def mult(idx):
    f=factorial(len(idx))
    for k in Counter(idx).values():
        f//=factorial(k)
    return f

def reps(h,k):
    if h==0:
        return [(0,1)]
    sub=reps(h-1,2)
    trees=[(2*s+z,w) for s,w in sub for z in range(2)]
    out=[]
    for idx in combinations_with_replacement(range(len(trees)),k):
        s=0
        w=mult(idx)
        for i in idx:
            t,b=trees[i]
            s=(s<<((1<<h)-1))|t
            w*=b
        out.append((s,w))
    return out

def run():
    paths=[str(r)+x for r in range(3) for x in ('','0','00','01','1','10','11')]
    X=1<<21
    E=[(1<<i,1<<j) for i,j in combinations(range(21),2)
       if not paths[j].startswith(paths[i]) and not paths[i].startswith(paths[j])]
    E.append((X,X*2))
    targets=[(s+X*i,w) for s,w in reps(3,3) for i in range(4)]
    assert len(targets)==52976 and sum(w for s,w in targets)==1<<23
    mask=(1<<len(targets))-1
    mark={}
    for i in range(23):
        mark[1<<i]=int(''.join('1' if s>>i&1 else '0' for s,w in reversed(targets)),2)
    @cache
    def row(a,h):
        # 第 t 位向量记录每一列目标是否能保住至少 t 点。单次计算只需 1 至 4。
        if not a and not h:
            return (mask,0,0,0,0)
        if not h:
            x=a&-a
            z=row(a^x,0)
            return (mask,)+tuple(z[t]|(z[t-1]&mark[x]) for t in range(1,5))
        f=list(row(a,h-1))
        for x in bits(a):
            u=row(a^x,h-1)
            for t in range(1,5):
                f[t]|=u[t]
        for x,y in E:
            if (x|y)&a==0:
                u,v=row(a|x,h-1),row(a|y,h-1)
                for t in range(1,5):
                    f[t]|=u[t]&v[t]
        for x,y in E:
            if (x|y)&a==x|y:
                u,v=row(a^x,h-1),row(a^y,h-1)
                for t in range(1,5):
                    f[t]&=u[t]|v[t]
        return tuple(f)
    def vals(a,h):
        rows=[u.to_bytes((len(targets)+7)//8,'little') for u in row(a,h)[1:]]
        return [sum(r[i//8]>>(i%8)&1 for r in rows) for i in range(len(targets))]
    before,after=vals(0,4),vals(X,3)
    groups=[dict(size=i,down=0,equal=0,up=0) for i in range(24)]
    for (s,w),b,a in zip(targets,before,after):
        full=sum(((s>>(7*i))&127)==127 for i in range(3))
        assert (a<b)==(not (s&X) and full>=2)
        if a<b:
            assert (b,a)==(4,3)
        groups[s.bit_count()]['down' if a<b else 'equal' if a==b else 'up']+=w
    for i,o in enumerate(groups):
        assert o['down']+o['equal']+o['up']==comb(23,i)
    groups=groups[1:]
    total={k:sum(o[k] for o in groups) for k in ['down','equal','up']}
    assert total['down']==764 and groups[13]['down']==3
    tests=[]
    for i,(s,w) in enumerate(targets):
        if s.bit_count()==14 and not s&(X*3) and before[i]>after[i]:
            x=next(j for j in range(3) if ((s>>(7*j))&127)==0)
            for j in (0,1,2):
                score=vals(1<<(7*x+j),3)[i]
                assert score==2
                tests.append(score)
    assert len(tests)==3
    rec=dict(target_orbits=len(targets),edges=len(E),states=row.cache_info().currsize,
             total=total,other_openings=tests,by_size=groups)
    print({k:v for k,v in rec.items() if k!='by_size'})
    row.cache_clear()
    return rec

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    Path(__file__).with_name('four.json').write_text(
        json.dumps(run(),indent=2)+'\n',encoding='utf8',newline='\n')
