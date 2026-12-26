"""第十八稿。持有集 A 和目标 S 均按顶点位集编码，低位对应位置 1。"""
from itertools import combinations

def bits(a):
    while a:
        x = a & -a
        yield x
        a ^= x

def subs(a):
    t = a
    while True:
        yield t
        if not t:
            return
        t = (t-1)&a

def edges(n):
    return [x|y for x,y in combinations(bits((1<<n)-1),2)]

def bound(h):
    L = 0
    for i in range(1,h+1):
        L = (i*(i-1)+2)*L+2
    return L, (h+1)*L+h*h+h+1

class Game:
    def __init__(self,n,E):
        self.n = n
        self.E = tuple(E)
        self.V = V = (1<<n)-1
        self.states = S = range(V+1)
        self.adj = {x:sum(e^x for e in E if x&e) for x in bits(V)}
        self.inside = I = [[e for e in E if e&a==e] for a in S]
        self.cover = [min((b for b in subs(a) if not I[a^b]),key=int.bit_count) for a in S]
        self.tau = [c.bit_count() for c in self.cover]
        self.rows = []
        self.child = []
        for a in S:
            # 乙选行、甲选一项、乙选该项的一个后继。等待、主动交出同样列入。
            rows = [[(a^x,) for x in bits(e)] for e in I[a]]
            free = [(a,)]+[(a^x,) for x in bits(a)]+[tuple(a|x for x in bits(e)) for e in I[V^a]]
            self.rows.append(rows+[free])
            self.child.append(sorted({t for row in rows+[free] for option in row for t in option}))

    def worst_cost(self,a,fees):
        return max(min(max(fees[t] for t in opt) for opt in row) for row in self.rows[a])

    def plus(self,a,good):
        return all(any(all(t in good for t in opt) for opt in row) for row in self.rows[a])

    def evaluate(self,H):
        # 独立的整数极大极小值表，未使用任何阶数截断。
        v = [[[(a&s).bit_count() for s in self.states] for a in self.states]]
        for _ in range(H):
            nxt = []
            for a in self.states:
                f = v[-1][a].copy()
                for opt in self.rows[a][-1][1:]:
                    x,y = opt[0], opt[-1]
                    f = [max(i,min(j,k)) for i,j,k in zip(f,v[-1][x],v[-1][y])]
                for e in self.inside[a]:
                    x,y = bits(e)
                    f = [min(i,max(j,k)) for i,j,k in zip(f,v[-1][a^x],v[-1][a^y])]
                nxt.append(f)
            v.append(nxt)
        return v
