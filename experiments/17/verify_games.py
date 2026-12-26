"""使用完整的逐步对抗作独立对照，输出每个图和初态的结果。"""
from pathlib import Path
from itertools import product
from collections import Counter
import csv,json
from geometry import Arena,edge_list,bits,atom_table,lifting,strict

here=Path(__file__).resolve().parent

def run(n,out):
    E=edge_list(n)
    atoms,masks,term=atom_table(n)
    sizes=[1,2,n]
    counts=Counter()
    stats=Counter()
    lengths=Counter()
    rates=Counter()
    examples={}
    for code in range(1<<len(E)):
        g=Arena(n,[e for j,e in enumerate(E) if (code>>j)&1])
        states=range(1<<n)
        D=[]
        for r in range(4):
            dp=g.brute_deadlines(r)
            assert dp==[g.deadline(a,r) for a in states],(n,code,r,dp)
            D.append(dp)
        values=term
        by_a=[[] for a in states]
        for h in (1,2,3,4):
            new=lifting(g,values)
            for a in states:
                # 使用整数终端值和完整选项逐项对照。全部四点图及每 32 张五点图抽查。
                if n==4 or code%32==0:
                    offset=0
                    for s in sorted(states[1:],key=lambda u:u.bit_count()):
                        m=s.bit_count()
                        v=g.value(a,[(values[t]>>offset & ((1<<m)-1)).bit_count() for t in states])
                        assert (new[a]>>offset & ((1<<m)-1))==(1<<v)-1
                        offset+=m
                        counts['scalar_checks']+=1
                assert new[a]&masks[1]==a
                for bit,(s,need) in enumerate(atoms[n:n+n*(n-1)],n):
                    v=int(bool(s&a) or h>D[0][a]) if s in g.edges else (s&a).bit_count()
                    assert ((new[a]>>bit)&1)==int(v>=need)
                    counts['pair_cells']+=1
                for k in sizes:
                    direction=strict(g,a,(new[a]&masks[k], [x&masks[k] for x in values]))
                    if k==1:assert direction==g.owner(a)
                    if h==1 and k>=2:
                        predict=-int(len(g.inner[a])==1) if g.inner[a] else int(len(g.blue[a])==1)
                        assert direction==predict,(code,a,h,k,direction,predict)
                    if h>=2 and k==2:
                        answer=g.owner(a)
                        if h==2 and answer==1:
                            answer=int(any(all((x&g.safe[a]) or not g.blue[a|x] for x in bits(e)) for e in g.blue[a]))
                        assert answer==direction,(n,code,a,h,k)
                        counts['pair_direction']+=1
                    if direction:assert direction==g.owner(a)
                    stats[(h,k,direction)]+=1
                    by_a[a].append(direction)
                if by_a[a][-2]!=by_a[a][-1]:
                    counts['pair_vs_full']+=1
                    examples.setdefault('pair_vs_full',(code,a,h,by_a[a][-3:]))
                if h>1 and by_a[a][-1]!=by_a[a][-4]:
                    counts['horizon_change']+=1
                    examples.setdefault('horizon',(code,a,h,by_a[a][-6:]))
            values=new
        for a in states:
            d=[dd[a] for dd in D]
            out.writerow([n,code,a,*d,*by_a[a]])
            if g.owner(a)<0:
                counts['start_negative']+=1
                for r in (1,2,3):
                    rates[(r,'none' if d[r] is None else 'extra' if d[r]>d[0] else 'equal')]+=1
                    if d[r] is not None and d[r]>d[0]:
                        examples.setdefault('extra'+str(r),(code,a,d))
            if not a:lengths[g.depth[g.V]]+=1
    return {'n':n,'graphs':1<<len(E),'starts':1<<(len(E)+n),
            'deadline_checks':4*(1<<(len(E)+n)),'counts':dict(counts),
            'initiative_by_h_order':[dict(h=h,k=k,Q=stats[h,k,-1],P=stats[h,k,1],neutral=stats[h,k,0])
                               for h,k in product(range(1,5),sizes)],
            'reversal':{r:{s:rates[r,s] for s in ['equal','extra','none']} for r in range(1,4)},
            'empty_red_depth':dict(sorted(lengths.items())),'examples':examples}

if __name__=='__main__':
    assert __debug__
    with (here/'games.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['n','edges','red','D0','D1','D2','D3']+
                   [f'H{h}_{k}' for h in range(1,5) for k in ('single','pair','full')])
        result=[run(n,w) for n in (3,4,5)]
    (here/'games.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(json.dumps(result,ensure_ascii=False))
