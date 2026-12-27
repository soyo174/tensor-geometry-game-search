"""Finite checks for the (2,3) supplement. No third party dependencies."""
from itertools import combinations_with_replacement
from functools import lru_cache

@lru_cache(None)
def w(n, u=0, v=0):
    assert n >= 1
    return min(max(2 + (w(i, u, 1) if i else -u),
                   3 + (w(n-1-i, 1, v) if i < n-1 else -v))
               for i in range(n))

def pieces(c):
    b = c % 3
    a = (c-4*b)//3
    assert a >= 0
    return a+2*b, b

assert [w(j) for j in range(1, 8)] == [3, 4, 6, 6, 7, 7, 8]
for m in range(1, 129):
    assert w(m) == w(m, 1, 0)
    assert w(m+1) >= w(m)
    assert pieces(w(m))[0] <= m - 3*(m >= 6)
    if m >= 6:
        assert 7 <= w(m) <= m+1
    else:
        assert 3*m-1 <= 2*w(m)

def check(lengths):
    used, doubles = pieces(sum(map(w, lengths)))
    loc = [(i, j) for i, size in enumerate(lengths) for j in range(size)]
    for cut in range(-1, len(loc)):
        for howmany in ([0] if cut == -1 else [1, 2]):
            banned = set(loc[cut:cut+howmany])
            keep = [x for x in loc if x not in banned]
            assert len(keep) >= used+1
            last, count = None, 0
            for i, j in keep:
                if last == (i, j-1):
                    last = None
                    count += 1
                else:
                    last = (i, j)
            assert count >= doubles
            yield 1

cases = sum(sum(check(t)) for k in range(1, 5)
            for t in combinations_with_replacement(range(1, 13), k) if max(t) >= 6)
print('fees', [w(j) for j in range(1, 8)])
print('lengths', 128, 'placement_checks', cases)
