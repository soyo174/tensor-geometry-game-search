"""三项三值和两项多值时的相等性判断。坐标和取值均从 0 编号。"""
from itertools import product, combinations
from functools import reduce
from operator import or_
from pathlib import Path
from verify import first_cost
import json

def target(i,x):
    return x[(i+1)%3] == x[i]

def check_protocols():
    count=0
    for i,x in inputs:
        # 早问，第一处编号即所报值。问一次，改写后留下布尔答案。
        z=x[i]
        assert z==x[i]
        late_label=int(x[(i+1)%3]==z)
        assert bool(late_label)==target(i,x)
        # 晚问，第一处编号为 0 至 4。值 0 整片保留，其余两值各拆两份。
        z=0 if x[i]==0 else 2*x[i]-1+int(target(i,x))
        assert 0<=z<5 and (z+1)//2==x[i]
        late_label=i if z==0 else 3+int(z%2==0)
        # 此时只看第二编号。前三个编号各做一次等值询问，另两个直接返回常数。
        y=(x[(late_label+1)%3]==0 if late_label<3 else late_label==4)
        assert y==target(i,x)
        count+=1
    return count

def exclude_smaller(n,d,capacity,states):
    def mask(predicate):
        return sum(1<<h for h,(i,x) in enumerate(states) if predicate(i,x))
    full=(1<<len(states))-1
    # 输出二值时，深度至多 1 的末树可化成常值、某项的等值测试或测试的否定。
    truth=mask(lambda i,x:x[(i+1)%d]==x[i])
    correct={truth,full^truth}
    for j,v in product(range(d),range(n)):
        prediction=mask(lambda i,x:x[j]==v)
        correct.update((truth^prediction, full^(truth^prediction)))
    assert len(correct)==2+2*n*d
    slices=[mask(lambda i,x:i==a and x[a]==v) for a,v in product(range(d),range(n))]
    assert len(slices)==n*d and all(z.bit_count()==n**(d-1) for z in slices)
    count=0
    minimum=100
    for A in combinations(sorted(correct),capacity):
        count+=1
        if reduce(or_,A)==full:
            minimum=min(minimum,first_cost(A,slices,n,d,0))
    assert minimum>capacity
    return dict(distinct_trees=len(correct),K2=capacity,families=count,min_K1=minimum)

def check_two(n):
    # 两项资料时，比较结果和指令无关。A 和 B 都有 t 个值，且并集为全部值。
    t=2*n//3
    K=2*n-t
    kept=[list(range(t)),list(range(n-t,n))]
    reports=[[(v,None) for v in kept[i]]+[(v,y) for v in range(n) if v not in kept[i] for y in [False,True]] for i in range(2)]
    tests=[(1-i,v) for i in range(2) for v in kept[i]]
    assert len(tests)<=K and all(len(table)==K for table in reports)
    total=0
    for i,x in product(range(2),product(range(n),repeat=2)):
        # 早问直接询问另一个坐标。
        assert (x[1-i]==x[i])==(x[0]==x[1])
        code=reports[i].index((x[i],None if x[i] in kept[i] else x[0]==x[1]))
        v,flag=reports[i][code]
        assert v==x[i]
        if flag is None:
            late=tests.index((1-i,v))
        else:
            late=next(k for k,(j,w) in enumerate(tests) if j==i and (w==v)==flag)
        j,w=tests[late]
        assert (x[j]==w)==(x[0]==x[1])
        total+=1
    return dict(n=n,K=K,inputs=total)

if __name__=='__main__':
    inputs=list(product(range(3),product(range(3),repeat=3)))
    three=exclude_smaller(3,3,4,inputs)
    two=exclude_smaller(4,2,5,list(product(range(2),product(range(4),repeat=2))))
    assert three['families']==4845 and two['families']==8568
    results=dict(inputs_per_protocol=check_protocols(),three=three,two=two,
                 two_constructions=[check_two(n) for n in range(3,17)])
    print(json.dumps(results))
    Path(__file__).with_name('comparison.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
