"""构图、检查空隙策略、按真实边清算 86 轮实例，核对参数算术。"""
from math import isqrt
from collections import Counter
from pathlib import Path
import json

def run86():
    # 图仅依照邻接构造。清算时不使用论文中的费用或节省公式。
    E=[];A=set();n=64
    def old(g,*centres):
        A.add(g)
        for x in centres:E.append((g,x))
    for t in 'UV':
        for j in range(1,n+1):
            x,y=f'{t}L{j}',f'{t}R{j}'
            E.append((x,y))
            if j<n:old(f'{t}g{j}',y,f'{t}L{j+1}')
            for a,c in ((x,12),(y,10)):
                for i in range(c):old(f'{a}_{i+1}',a)
    E.append(('a','b'))
    vs={x for e in E for x in e}
    adj={x:set() for x in vs}
    for a,b in E:adj[a].add(b);adj[b].add(a)
    assert len(vs)==3200 and not any(x in A and y in A for x,y in E)
    todo=set(vs);components=0
    while todo:
        st=[todo.pop()];components+=1
        while st:
            t=st.pop();hits=adj[t]&todo;st+=list(hits);todo-=hits
    assert components==3 and len(vs)==len(E)+components
    S={x for x in vs if x.startswith('U') and '_' not in x}
    assert len(S)==191
    traces=[]
    for gap in range(n+1):
        I=A.copy();t=0;trace=[];lo=0;hi=n
        while lo<hi:
            # 等长的完全树，只把最右边的叶子再分为二。
            pivot=lo+(hi-lo+1)//2
            assert lo<pivot<=hi
            l,r=f'UL{pivot}',f'UR{pivot}'
            assert l not in I and r not in I and r in adj[l]
            x=l if gap<pivot else r
            if x==l:hi=pivot-1
            else:lo=pivot
            clash=adj[x]&I
            I.add(x);I-=clash;t+=1+len(clash)
            trace.append([x,t,len(I&S)])
            assert all(not (a in I and b in I) for a,b in E)
        assert lo==gap and t<=85 and len(I&S)==64
        last=next((x,y) for x,y in E if x in S-I and y in S-I)
        assert all(len((I|{a})&S)==65 for a in last)
        traces.append(dict(gap=gap,moves=trace,before_last=t,last_pair=last))
    assert max(z['before_last'] for z in traces)==85
    return dict(vertices=len(vs),edges=len(E),owned=len(A),targets=len(S),components=components,
                hist=dict(sorted(Counter(z['before_last'] for z in traces).items())),traces=traces)

def orient():
    ct=Counter()
    for n in range(1,11):
        for gap in range(n+1):
            for m in range(1<<n):
                turns=[i if i<=gap else i-1 for i in range(1,n+1) if m>>(i-1)&1]
                charge={i for i in turns if 0<i<n}
                gain=len(turns)-len(charge)
                lower=max([0]+[i for i in range(1,n+1) if m>>(i-1)&1 and i<=gap])
                upper=min([n]+[i-1 for i in range(1,n+1) if m>>(i-1)&1 and i>gap])
                assert 0<=gain<=1 and (gain==1)==(lower==upper)
                ct['gap_sets']+=1
    # 各种询问顺序。状态 (剩余候选数，有效划分数，是否已给过左端)。
    for n in range(1,257):
        length=n.bit_length()
        seen=set()
        def visit(m,j,left):
            key=(m,j,left)
            if key in seen:return
            seen.add(key)
            if m==1:
                assert j>=length and (j!=length or left)
                return
            if j>=length:return
            for a in range(1,m):
                takeleft=(j+1==length) or a>=m-a
                visit(a if takeleft else m-a,j+1,left or takeleft)
                ct['split_checks']+=1
        visit(n+1,0,False)
    return dict(ct)

def tune(H):
    k=isqrt((H-2)//6)
    C,r=divmod(H-2,k);C-=2;D=2*k+r
    assert k>=3 and H==k*C+2+D and C>=6*k-2 and 2*k<=D<=3*k-1
    assert (k+1)*(C-1)>H-1 and (k-1)*(C+2)+2*D<=H-2
    assert k*(C+2)<=H-2 and k*(C-1)+2*D>H-1
    return dict(H=H,k=k,C=C,fee=D,order=3*(1<<(k-1))+1)
if __name__=='__main__':
    if not __debug__:raise RuntimeError('需保留断言')
    g=run86()
    out=Path(__file__).resolve().parent
    (out/'traces86.json').write_text(json.dumps(g,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    t=orient()
    for h in range(56,1000001):tune(h)
    t['tuned_horizons']=1000001-56
    t['examples']=[tune(h) for h in (56,86,130,386,602,866,1538,2402,6146)]
    print(g['hist'],t)
    (out/'checks.json').write_text(json.dumps(t,indent=2)+'\n',encoding='utf8')
