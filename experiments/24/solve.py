"""Fixed-target solver for the graph game of paper 24, independent start only.
Run python solve.py input.json. Vertices are integers from 0 to n - 1.
Keys: n, edges (pairs), A (held), S (targets), optionally C (new-target cover).
No external packages. Size is exponential in the REDUCED set of new targets.
"""
from collections import Counter, defaultdict, deque
from heapq import heappop, heappush
from math import inf
import json
import sys


def neighbours(adj, vertices):
    out = set()
    for z in vertices:
        out.update(adj[z])
    return out


def matching(adj, left, right):
    """Augment a matching with one new source at a time, iteratively."""
    lmate, rmate = {}, {}
    for start in sorted(left):
        que, parent, end = deque([start]), {}, None
        while que and end is None:
            u = que.popleft()
            for v in sorted(adj[u] & right):
                if v in parent:
                    continue
                parent[v] = u
                if v not in rmate:
                    end = v
                    break
                que.append(rmate[v])
        while end is not None:
            u = parent[end]
            nxt = lmate.get(u)
            lmate[u], rmate[end] = end, u
            end = nxt
    return lmate, rmate


def cover(adj, B):
    """Exact on bipartite inputs. Else use the ends of a maximal matching."""
    color = {}
    for start in sorted(B):
        if start in color:
            continue
        color[start] = 0
        que = deque([start])
        while que:
            u = que.popleft()
            for v in sorted(adj[u] & B):
                if v not in color:
                    color[v] = 1 - color[u]
                    que.append(v)
                elif color[v] == color[u]:
                    C = set()
                    for z in sorted(B):
                        rem = (adj[z] & B) - C
                        if z not in C and rem:
                            C.update((z, min(rem)))
                    return C
    L = {z for z in B if not color[z]}
    R = B - L
    ml, mr = matching(adj, L, R)
    seen, reached = L - set(ml), set()
    que = deque(seen)
    while que:
        u = que.popleft()
        for v in adj[u] & R - reached:
            reached.add(v)
            if mr[v] not in seen:
                seen.add(mr[v])
                que.append(mr[v])
    return (L - seen) | reached


def shrink(adj, A, S, C):
    """The fixed new-target list, independent of the horizon."""
    R, B = A & S, S - A
    Z = B - C
    if not C <= B or C - neighbours(adj, B) or Z & neighbours(adj, Z):
        raise ValueError("C must cover new edges and contain no isolated new vertex")
    U = set()
    while True:
        M = C | U
        Q = Z & neighbours(adj, M)
        add = {y for y in R - U if len(adj[y] & (C | Q)) >= 2}
        if not add:
            break
        U.update(add)
    L = Q & neighbours(adj, R - U)
    W = Q - L
    shared = {p for p in A - S if len(adj[p] & (C | W)) >= 2}
    E = {z for z in W if len(adj[z] & M) > 1 or adj[z] & shared}
    keep = C | E
    for u in sorted(M):
        leaves = adj[u] & (W - E)
        if leaves:
            keep.add(min(leaves, key=lambda z: (len(adj[z] & A), z)))
        elif adj[u] & L:
            keep.add(min(adj[u] & L))
    return keep


def graph_of_states(adj, A, old, new):
    # Rename scoring vertices. A non-scoring held vertex is paid once, at
    # the first acquisition of one of its new neighbours.
    ids = sorted(old) + sorted(new)
    local = {v: 1 << i for i, v in enumerate(ids)}
    def mask(v):
        return sum(local[z] for z in adj[v] if z in local)
    noncredit = Counter(mask(p) for p in A - old)
    nb = [mask(v) for v in ids]
    edges = [(i, j) for j in range(len(ids)) for i in range(j) if nb[j] >> i & 1]
    r = len(old)
    # Equal patterns of paid groups have the same future charges.
    # This is the image of the set of acquired new vertices, not an
    # arbitrary subset of the non-scoring vertices.
    patterns = sorted(noncredit.keys() - {0})
    hit = [sum(1 << i for i, m in enumerate(patterns) if m >> z & 1)
           for z in range(len(ids))]
    def price(mask):
        cost = 0
        while mask:
            cost += noncredit[patterns[(mask & -mask).bit_length()-1]]
            mask &= mask - 1
        return cost
    fees = {}
    initial = ((1 << r) - 1, 0)
    states, num, queue = [initial], {initial: 0}, deque([initial])
    predecessors = defaultdict(list)
    score, last, owners = [], [], []
    while queue:
        st = queue.popleft()
        I, seen = st
        score.append(I.bit_count())
        nact = 0
        for pair in edges:
            if any(I >> z & 1 for z in pair):
                continue
            act = len(owners)
            owners.append(num[st])
            nact += 1
            for z in pair:
                bit = 1 << z
                if (seen, z) not in fees:
                    fees[seen, z] = price(hit[z] & ~seen)
                cost = 1 + (nb[z] & I).bit_count() + fees[seen, z]
                nxt = (I & ~nb[z] | bit, seen | hit[z])
                if nxt not in num:
                    num[nxt] = len(states)
                    states.append(nxt)
                    queue.append(nxt)
                predecessors[num[nxt]].append((act, cost))
        last.append(score[-1] + bool(nact))
    assert len(states) <= 5**r * 3**(len(new)-r)
    return score, last, owners, predecessors, len(noncredit.keys() - {0})


def earliest(limit, goals, owners, predecessors):
    """Label a request only when BOTH replies have a settled duration."""
    todo = [(0, i) for i, s in enumerate(goals) if s >= limit]
    used = [False] * len(goals)
    pending = [2] * len(owners)
    worst = [0] * len(owners)
    while todo:
        t, i = heappop(todo)
        if used[i]:
            continue
        if i == 0:
            return t
        used[i] = True
        for a, cost in predecessors[i]:
            pending[a] -= 1
            worst[a] = max(worst[a], t + cost)
            if pending[a] == 0 and not used[owners[a]]:
                heappush(todo, (worst[a], owners[a]))
    return inf


def solve(data):
    n = data["n"]
    A, S = set(data["A"]), set(data["S"])
    adj = [set() for _ in range(n)]
    if any(x < 0 or x >= n for x in A | S):
        raise ValueError("vertex outside range")
    for x, y in data["edges"]:
        if x == y or min(x, y) < 0 or max(x, y) >= n or y in adj[x]:
            raise ValueError("expected a simple graph")
        adj[x].add(y)
        adj[y].add(x)
    if A & neighbours(adj, A):
        raise ValueError("the initial holding must be independent")
    B = S - A
    C = set(data["C"]) if "C" in data else cover(adj, B)
    new = shrink(adj, A, S, C)
    old = set(matching(adj, A & S, new)[0])
    p, v, owners, pred, types = graph_of_states(adj, A, old, new)
    start = len(A & S)
    out = dict(n=n, initial=start, k=len(C), cover=sorted(C),
               new=sorted(new), old=sorted(old), shift=start-len(old),
               fee_types=types, states=len(p), actions=len(owners))
    for key, goals, delay in (("p", p, 0), ("v", v, 1)):
        steps = [[0, start]]
        for j in range(len(old)+1, len(old)+len(new)+1):
            t = earliest(j, goals, owners, pred)
            if t == inf:
                break
            steps.append([t+delay, j+start-len(old)])
        out[key] = steps
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python solve.py input.json")
    with open(sys.argv[1], encoding="utf-8-sig") as f:
        print(json.dumps(solve(json.load(f)), indent=2))
