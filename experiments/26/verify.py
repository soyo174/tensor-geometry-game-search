"""Cross-check the manuscript, interactive data, and solver transcripts. Python 3.10+."""
import csv
import json
import re
from pathlib import Path

base = Path(__file__).resolve().parent
def read(f):
    return f.read_text(encoding='utf-8-sig')
def rows(name):
    with (base/name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

ms = read(base.parents[1]/'markdown'/'博弈决策的终局保证与森林上的最小目标名单.md')
def pg(n):
    return ms.split(f'id="sec-{n}"></a>')[1].split('\n## ')[0]
labels = rows('labels.csv')
assert len(labels)==40 and sum(int(r['cases_hex'],16).bit_count() for r in labels)==214
for j,r in enumerate(labels,1):
    line='| {} | {} | {} | {} | `{}` |'.format(j,*r.values())
    assert line in pg(21+(j>20)),line
def attack(t,got):
    if not t: return 0
    x,y,l,r=t
    asked=','.join(got)
    line='| '+('$'+asked+'$' if asked else '空')+' | $'+x+y+'$ |'
    assert line.replace('1','_1').replace('2','_2').replace('3','_3') in pg(15)
    return 1+attack(l,got+[x])+attack(r,got+[y])
assert attack(json.loads(read(base/'certificate.json'))['attack'],[])==9
print('40 labels, 214 instances and 9 requests agree with the paper')

allrows=rows('all.csv')
assert len(allrows)==4096 and all(int(r['retained'])==j for j,r in enumerate(allrows))
assert [sum(int(r[c]) for r in allrows) for c in ('states','actions')]==[725287,2675687]
names='c1 c2 c3 t1 t2 t3 L1 R1 w1 L2 R2 w2'.split()
short=rows('times.csv')
assert len(short)==13
for r in short:
    m=4095 if r['omit']=='full' else 4095^(1<<names.index(r['omit']))
    assert r['p6']==r['v6']=='-1'
    assert all(allrows[m][k]==v for k,v in r.items() if k in allrows[m])
data = [[int(r[x]) for x in 'p3 p4 p5 v3 v4 v5'.split()] for r in allrows]
assert max(map(max,data))==47
view = read(base/'再等一轮，十二个目标还要留几个.html')
raw = re.search(r'const data\s*=\s*(\[\[.*?\]\])',view,re.S)
assert json.loads(raw[1])==data
print('13 reverse records, 4096 subsets and offline data agree')
def score(m,h):
    return 2+sum(0<=v<=h for v in data[m][3:])
for h in range(49):
    v=score(4095,h)
    good=[m for m in range(4096) if score(m,h)==v]
    best=min(m.bit_count() for m in good)
    name='1 至 14' if 1<=h<=14 else '18 至 28' if 18<=h<=28 else '34 及以后' if h>=34 else str(h)
    assert f'| {name} | {v} | {len(good)} | {best} |' in pg(45)
assert score(247,30)==score(63,31)==5
print('49 horizons, including both short lists, agree with page 45')
small=rows('choice.csv')
assert len(small)==128 and len({r['mask'] for r in small})==128
def v(r,h):
    return 1+sum(0<=int(r[k])<=h for k in ('v2','v3','v4','v5'))
for h in range(13):
    best=max(v(r,h) for r in small)
    assert best==1+(h>=1)+(h>=2)+(h>=5)
    assert min(int(r['new']) for r in small if v(r,h)==best)==2*(best-1)
assert [int(r['mask']) for r in small if v(r,5)==4 and r['new']=='6']==[471-4]
assert all(int(r['mask'])&4 for r in small if v(r,2)==3)
assert sum(all(v(r,h)==v(small[0],h) for h in range(13)) for r in small)==1
print('128 ten-vertex lists agree with page 40')
