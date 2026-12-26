"""复算第 36、37 页的交叉表。只解析原始 CSV，不调用求解器。"""
import csv
from pathlib import Path
from collections import Counter, defaultdict

def main():
    if not __debug__:
        raise RuntimeError("请使用默认模式运行，保留断言")
    seen=set()
    labels=Counter()
    gaps=Counter()
    differences=defaultdict(Counter)
    starts=defaultdict(Counter)
    with Path(__file__).with_name("games.csv").open(encoding="utf-8",newline="") as f:
        for row in csv.DictReader(f):
            n,graph,a=key=tuple(int(row[k]) for k in ("n","edges","red"))
            assert n in (3,4,5) and 0<=graph<1<<(n*(n-1)//2) and 0<=a<(1<<n)
            assert key not in seen
            seen.add(key)
            for h in range(1,5):
                x,y,z=(int(row[f"H{h}_{k}"]) for k in ("single","pair","full"))
                assert x==int(row["H1_single"]) and {x,y,z}<={-1,0,1}
                assert min(x*y,x*z,y*z)>=0
                rec=differences[h]
                rec["12"]+=x!=y
                rec["2n"]+=y!=z
                rec["1n"]+=x!=z
            labels[x]+=1
            if x==-1:
                d0,d1=int(row["D0"]),int(row["D1"])
                assert d1>=d0>0 and not row["D3"]
                gaps[d1-d0]+=1
                rec=starts[n]
                rec["total"]+=1
                rec["same"]+=d1==d0
                rec["extra"]+=d1>d0
                rec["twice"]+=bool(row["D2"])
                if row["D2"]:
                    assert int(row["D2"])>=d1 and int(row["D2"])>d0
    assert len(seen)==33856 and labels=={1:11585,-1:20641,0:1630}
    diff=[tuple(differences[h][k] for k in ("12","2n","1n")) for h in range(1,5)]
    costs=[tuple(starts[n][k] for k in ("total","same","extra","twice")) for n in (3,4,5)]
    assert diff==[(19204,0,19204),(3445,10419,13864),(0,6446,6446),(0,1683,1683)]
    assert costs==[(19,0,19,0),(479,42,437,21),(20143,3190,16953,5222)]
    assert gaps=={0:3232,1:15098,2:2182,3:124,4:5}
    print("p36",diff,"totals",tuple(map(sum,zip(*diff))))
    print("p37",costs,"totals",tuple(map(sum,zip(*costs))))
    print("D1-D0",dict(sorted(gaps.items())))

if __name__=="__main__":
    main()
