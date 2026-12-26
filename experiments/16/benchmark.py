"""比较同一建表算法的原始容量键与合并后的容量键，整数结果必须全相等。"""
import json,gc,platform,sys
from pathlib import Path
from statistics import median
from time import perf_counter_ns
from itertools import product
from engine import solve,price,replies,sign,COST

batch=list(product((2,3,4),range(5,11),range(3,8),range(9),range(4)))
def run(fold):
    for f in (solve,price,replies):f.cache_clear()
    start=perf_counter_ns()
    output=[]
    for c,K,h,A,B in batch:
        if fold:K=max((k for k in COST if K>=k),default=5)
        v=sign(c,K,A,B,0)
        p=(c,K,h,A,B,0)
        output.append((v,solve(*p,0,0),solve(*p,1,1) if v==-1 else None,
                       solve(*p,1,2) if v==-1 else None))
    elapsed=(perf_counter_ns()-start)/1e6
    return output,elapsed,solve.cache_info().currsize

def main():
    ref=run(False)[0]
    assert ref==run(True)[0]
    results={'runtime':platform.python_version(),'system':sys.platform,
             'tasks':len(batch),'times_ms':{'raw':[],'fold':[]},'states':{}}
    for j in range(12):
        for folded in ((False,True) if j%2==0 else (True,False)):
            gc.collect()
            out,dt,n=run(folded)
            assert out==ref
            key='fold' if folded else 'raw'
            results['times_ms'][key].append(round(dt,4))
            results['states'][key]=n
    results['median_ms']={k:round(median(t),3) for k,t in results['times_ms'].items()}
    rep=json.dumps(results,indent=2)
    print(rep)
    filename=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('benchmark-new.json')
    filename.write_text(rep+'\n',encoding='utf8')
if __name__=='__main__':main()
