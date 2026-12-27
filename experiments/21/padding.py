"""Raw-rule audit of Lemma 15. No graph reduction is used by the recursion."""
from functools import lru_cache
from itertools import combinations
from pathlib import Path
import json


def game(n, edges):
    full = (1 << n) - 1

    @lru_cache(None)
    def options(a):
        give = tuple(a ^ (1 << i) for i in range(n) if (a >> i) & 1)
        take = tuple((a | x, a | y) for x, y in edges if not (a & (x | y)))
        force = tuple((a ^ x, a ^ y) for x, y in edges if a & x and a & y)
        return give, take, force

    @lru_cache(None)
    def v(h, a, s):
        assert 0 <= a <= full and 0 <= s <= full
        if h == 0:
            return (a & s).bit_count()
        give, take, force = options(a)
        u = lambda b: v(h-1, b, s)
        p = max([u(a)] + [u(b) for b in give] +
                [min(u(x), u(y)) for x, y in take])
        return min([p] + [max(u(x), u(y)) for x, y in force])

    return v, options


def check(n, e, w):
    prefix = (1 << n)-1
    u = ((1 << w)-1) << n
    added = [(1 << (n+i), 1 << (n+w+j)) for i in range(w) for j in range(w)]
    v, options = game(n, e)
    f, _ = game(n+2*w, e + added)
    seen = unchanged = new_gives = 0
    for a in range(1 << n):
        give, take, force = options(a)
        steps = {a, *give, *(z for pair in take + force for z in pair)}
        for h in range(1, 5):
            for s in range(1 << (n+2*w)):
                pre = v(h, a, s & prefix)
                before = f(h, a | u, s)
                assert before == pre + (s & u).bit_count()
                seen += 1
                for b in steps:
                    after = f(h-1, b | u, s)
                    assert after-before == v(h-1, b, s & prefix)-pre
                    unchanged += 1
            for i in range(w):
                x = 1 << (n+i)
                assert f(h-1, (a | u) ^ x, x) - f(h, a | u, x) == -1
                assert f(h-1, (a | u) ^ x, 0) - f(h, a | u, 0) == 0
                new_gives += 1
    v.cache_clear()
    f.cache_clear()
    return seen, unchanged, new_gives


def main():
    report = []
    for w in range(1, 4):
        g = states = common = extra = 0
        for n in range(1, 4):
            pairs = [(1 << x, 1 << y) for x, y in combinations(range(n), 2)]
            for mask in range(1 << len(pairs)):
                edges = [e for i, e in enumerate(pairs) if mask >> i & 1]
                a, b, c = check(n, edges, w)
                g += 1
                states += a
                common += b
                extra += c
        report.append(dict(width_of_added_component=w, labelled_base_graphs=g,
                           positions_with_target_and_horizon=states,
                           original_successor_differences=common,
                           new_give_singleton_exceptions=extra))
    s = json.dumps(report, indent=2)
    Path(__file__).with_suffix('.json').write_text(s+'\n', encoding='utf8')
    print(s)


if __name__ == '__main__':
    main()
