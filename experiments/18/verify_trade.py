"""用是否可行的布尔递推检查星图权衡。枚举准备费用和期限。"""
from arena import Game,bits
from functools import cache
import json
from pathlib import Path

def run():
    g=Game(6,[3,5,9,48])
    v=g.evaluate(4)
    w={1:9,2:1,4:1,8:1,16:1,32:1}
    @cache
    def test(a,h,d,b):
        if h<1 or b<0:
            return False
        # 宣布须先于乙行动。一轮兑现，严格增加单点，且全部目标不丢。
        if not g.inside[a]:
            good={y for y in g.child[a] if (y&a)==a and a!=y and not g.inside[y]
                  and all(u<=z for u,z in zip(v[h][a],v[h-1][y]))}
            if g.plus(a,good):
                return True
        if d<=0:
            return False
        good={y for y in g.child[a] if test(y,h-1,d-1,b-sum(w[x] for x in bits(a&~y)))}
        return g.plus(a,good)
    table=[[int(test(15,4,d,c)) for c in range(13)] for d in range(4)]
    for d,row in enumerate(table):
        assert row==[int((d>=1 and c>=9) or (d>=3 and c>=3)) for c in range(13)]
    losses={y for y in g.child[15] if v[4][15]!=v[3][y] and
            all(u>=z for u,z in zip(v[4][15],v[3][y]))}
    q=(losses!=set(g.child[15]) and not g.plus(15,set(g.child[15])-losses))
    return dict(table=table,Q_start=q)

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('需要启用断言')
    rec=run()
    print(rec)
    Path(__file__).with_name('trade.json').write_text(json.dumps(rec,indent=2)+'\n',encoding='utf8',newline='\n')
