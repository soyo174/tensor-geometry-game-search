"""第十七稿。顶点以二进制位标记，空图也纳入扫描。"""
from itertools import combinations
from functools import cache

def bits(mask):
    while mask:
        bit=mask & -mask
        yield bit
        mask^=bit

def subsets(mask):
    s=mask
    while True:
        yield s
        if s==0:break
        s=(s-1)&mask

def edge_list(n):
    return [x|y for x,y in combinations((1<<i for i in range(n)),2)]

class Arena:
    def __init__(self,n,edges):
        self.n=n
        self.edges=tuple(edges)
        self.V=V=(1<<n)-1
        self.inner=[tuple(e for e in edges if (e&s)==e) for s in range(V+1)]
        self.closed=[(s | self.neighbors(s)) for s in range(V+1)]
        self.safe=[V ^ self.closed[s] for s in range(V+1)]
        self.blue=[self.inner[V^s] for s in range(V+1)]
        # 每一行是乙的一种初始行动，每个选项是一组仍由乙选择的后继。
        self.rows=[]
        for a in range(V+1):
            attacks=[tuple((a^x,) for x in bits(e)) for e in self.inner[a]]
            free=[(a,)]+[(a^x,) for x in bits(a)]+[tuple(a|x for x in bits(e)) for e in self.blue[a]]
            self.rows.append(tuple(attacks+[tuple(free)]))
        self.depth=[]
        for r in range(V+1):
            val=max((1+min(self.depth[r & ~self.closed[x]] for x in bits(e)) for e in self.inner[r]),default=0)
            self.depth.append(val)
    def neighbors(self,s):
        ans=0
        for e in self.edges:
            if e&s:ans|=e
        return ans
    def can(self,a,targets):
        return all(any(all(t in targets for t in opt) for opt in row) for row in self.rows[a])
    def owner(self,a):
        return -1 if self.inner[a] else int(bool(self.blue[a]))
    def value(self,a,values):
        return min(max(min(values[t] for t in opt) for opt in row) for row in self.rows[a])
    def deadline(self,a,r):
        return min(((a^i).bit_count() for i in subsets(a)
                    if not self.inner[i] and self.depth[self.safe[i]]>=r),default=None)
    def brute_deadlines(self,r):
        # 完整行动树上的集合逆推。不使用图的闭邻域、最小覆盖或深度公式。
        V=self.V
        states=set(range(V+1))
        pos={a for a in states if self.can(a,{b for b in states if b!=a and (b&a)==a})}
        neg={a for a in states if not self.can(a,{b for b in states if b==a or (b&a)!=b})}
        assert not pos&neg
        assert all(self.owner(a)==int(a in pos)-int(a in neg) for a in states)
        target=states-neg
        for step in range(r):
            target={a for a in pos if self.can(a,{t for t in target if t!=a and (t&a)==a})}
        ans=[0 if a in target else None for a in range(V+1)]
        for cost in range(1,len(states)+1):
            added={a for a in states-target if self.can(a,target)}
            if not added:break
            for a in added:ans[a]=cost
            target|=added
        return ans

def strict(game,a,labels):
    # labels[t] 的每个比特是一项对甲有利的检验。回合可双过，因此自动有非严格结果的例外
    # 仅对相同层比较成立。不同剩余时域时必须按实际可达结果另验敏感性。
    possible={t for row in game.rows[a] for opt in row for t in opt}
    root,child=labels
    gains={t for t in possible if root!=child[t] and (root&child[t])==root}
    losses={t for t in possible if root!=child[t] and (root&child[t])==child[t]}
    p=bool(gains) and gains!=possible and game.can(a,gains)
    q=bool(losses) and losses!=possible and not game.can(a,possible-losses)
    assert not(p and q)
    return int(p)-int(q)

def lifting(g,vals):
    # 在单调布尔检验中，max 对应按位并、min 对应按位交。
    def bmax(masks):
        ans=0
        for x in masks:ans|=x
        return ans
    def bmin(masks):
        ans=-1
        for x in masks:ans&=x
        return ans
    return [bmin(bmax(bmin(vals[t] for t in opt) for opt in row) for row in rows) for rows in g.rows]

def atom_table(n):
    total=1<<n
    masks=[0]*(n+1)
    labels=[]
    for k in range(1,n+1):
        masks[k]=masks[k-1]
        for s in range(1,total):
            if s.bit_count()==k:
                for j in range(1,k+1):
                    masks[k]|=1<<len(labels)
                    labels.append((s,j))
    terminal=[sum(1<<j for j,(s,t) in enumerate(labels) if (a&s).bit_count()>=t) for a in range(total)]
    return labels,masks,terminal
