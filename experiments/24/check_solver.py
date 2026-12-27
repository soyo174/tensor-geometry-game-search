"""Compare the time-to-threshold solver with independent original-action recursion."""
import importlib.util
import itertools
import json
import random
from pathlib import Path

root = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("paper_24_solver", root/"solve.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
solve = module.solve


def raw(data):
    n = data["n"]
    A = sum(1 << i for i in data["A"])
    S = sum(1 << i for i in data["S"])
    edges = [(1 << i, 1 << j) for i, j in data["edges"]]
    holds = range(1 << n)
    legal = []
    for I in holds:
        drops = [I] + [I ^ (1 << i) for i in range(n) if I >> i & 1]
        take = [(I | x, I | y) for x, y in edges if not I & (x | y)]
        give = [(I ^ x, I ^ y) for x, y in edges if I & x and I & y]
        legal.append((drops, take, give))
    steps = {}
    for key in ("p", "v"):
        values = [-100 if key == "p" and legal[I][2] else (I & S).bit_count() for I in holds]
        steps[key] = [[0, values[A]]]
        for h in range(1, (1 << n) * (n+1) + 3):
            nxt = []
            for drops, take, give in legal:
                allow = max(values[u] for u in drops)
                for a, b in take:
                    allow = max(allow, min(values[a], values[b]))
                for a, b in give:
                    allow = min(allow, max(values[a], values[b]))
                nxt.append(allow)
            if nxt == values:
                break
            if nxt[A] != values[A]:
                assert nxt[A] == values[A] + 1, (key, data)
                steps[key].append([h, nxt[A]])
            values = nxt
        else:
            raise AssertionError("iteration did not reach a fixed point")
    return steps


def compare(data, row):
    ans, reference = solve(data), raw(data)
    for key in ("p", "v"):
        assert ans[key] == reference[key], (key, data, ans, reference)
    row["inputs"] += 1
    row["states"] += ans["states"]
    row["actions"] += ans["actions"]
    row["shifts"] += bool(ans["shift"])
    row["new_reductions"] += len(ans["new"]) < len(set(data["S"])-set(data["A"]))
    row["max_states"] = max(row["max_states"], ans["states"])


def all_tests():
    rng = random.Random(24421)
    rows = []
    for n in range(1, 10):
        row = dict(n=n, inputs=0, shifts=0, new_reductions=0, states=0, actions=0, max_states=0)
        pairs = list(itertools.combinations(range(n), 2))
        count = (1 << len(pairs)) if n <= 5 else 240
        for k in range(count):
            if n <= 5:
                edges = [e for j, e in enumerate(pairs) if k >> j & 1]
            elif k % 3:
                edges = rng.sample(pairs, rng.randrange(1, len(pairs)+1))
            else:
                edges = [(j, rng.randrange(j)) for j in range(1, n)]
            def included(m):
                return [i for i in range(n) if m >> i & 1]
            indep = [m for m in range(1 << n)
                     if not any(m >> x & 1 and m >> y & 1 for x, y in edges)]
            if n <= 4:
                cases = itertools.product(indep, range(1 << n))
            else:
                cases = [(rng.choice(indep), rng.randrange(1 << n)),
                         (rng.choice(indep), (1 << n)-1)]
            for a, s in cases:
                compare(dict(n=n, edges=edges, A=included(a), S=included(s)), row)
        rows.append(row)
    return rows


def grown(m):
    # Add strictly dearer substitutes for the leaves 3, 6, 7.
    edges = [(0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 6), (0, 7)]
    edges += [(3, j) for j in range(8, 11)] + [(6, j) for j in range(11, 16)]
    A, S = [0]+list(range(8, 16)), list(range(8))
    n = 16
    for _ in range(m):
        for u, d in ((2, 4), (5, 6), (0, 1)):
            edges.append((u, n))
            S.append(n)
            for j in range(n+1, n+d+1):
                edges.append((n, j))
                A.append(j)
            n += d+1
    return dict(n=n, edges=edges, A=A, S=S, C=[2, 5])


if __name__ == "__main__":
    res = dict(raw=all_tests())
    g = json.loads((root/"tree18.json").read_text("utf-8"))
    res["tree18"] = solve(g)
    assert res["tree18"]["p"] == [[0, 1], [3, 2], [7, 3]]
    g["S"].remove(9)
    res["tree18_without_9"] = solve(g)
    assert res["tree18_without_9"]["p"] == [[0, 1], [3, 2], [8, 3]]
    res["small"] = solve(grown(0))
    res["large"] = solve(grown(10000))
    assert res["small"]["p"] == [[0, 1], [3, 2], [9, 3]]
    for k in ("p", "v", "old", "new", "states", "actions"):
        assert res["large"][k] == res["small"][k]
    (root/"solver_checks.json").write_text(json.dumps(res, indent=2)+"\n", encoding="utf-8")
    print("inputs:", sum(row["inputs"] for row in res["raw"]))
    print("large:", res["large"])
