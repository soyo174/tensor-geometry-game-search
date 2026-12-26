"""Compile a static offline reader from every verified strategy. No network or runtime needed for the reader."""
from pathlib import Path
import csv,json
import engine as E

here=Path(__file__).resolve().parent
rows={}
states={}
def index(p):
    key=','.join(map(str,p))
    if not p[2] or key in states:return
    choices=E.moves(p)
    assert choices
    states[key]=[choices[0]['sign'],int(choices[0]['active']),[[w['x'],w['u'],w['score']] for w in choices]]
    for w in choices:index(w['next'])

with (here/'sweep.csv').open(encoding='utf-8') as f:
    for row in list(csv.reader(f))[1:]:
        c,k,h,a,b,sign,im,one,two,score,r1,r2=[int(s) if s else None for s in row]
        key=','.join(map(str,(c,k,h,a,b)))
        rows[key]=[sign,im,one,two,score,r1,r2]
        for d,r,g in [(0,0,score),(1,1,r1),(1,2,r2)]:
            if g is None:continue
            p=c,k,h,a,b,0,d,r
            assert g==E.solve(*p)
            if g>=0:index(p)
assert len(rows)==3240
payload=json.dumps([rows,states],separators=(',',':'))
template=(here/'explorer.tpl').read_text(encoding='utf-8')
assert template.count('___DATA___')==1
(here/'反先实验.html').write_text(template.replace('___DATA___',payload),encoding='utf-8')
print('initial cases',len(rows),'decision records',len(states),'bytes',len(payload))
