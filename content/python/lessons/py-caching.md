---
title: Caching Results with functools
kind: theory_practice
---
=== theory
Some functions get called again and again with the **same arguments**. Instead of redoing the work, you can remember each answer the first time and hand it back instantly next time. That trick is called **memoization**, and `functools` gives it to you as a decorator.

```python
from functools import cache

@cache
def delivery_fee(zone: int) -> float:
    print(f"  working out zone {zone}...")
    return 4 + zone * 2.5

print(delivery_fee(3))
print(delivery_fee(3))   # answered from the cache: no "working out" line
print(delivery_fee.cache_info())
```

```
  working out zone 3...
11.5
11.5
CacheInfo(hits=1, misses=1, maxsize=None, currsize=1)
```

- `@cache` keeps every answer forever. `@lru_cache(maxsize=128)` keeps only the 128 most recently used ones, which is safer for long-running programs.
- `cache_info()` reports **hits** (answered from memory) and **misses** (actually computed).
- Arguments must be **hashable** (numbers, strings, tuples), because they become dictionary keys. A list argument raises `TypeError`.
- Only cache **pure** functions: same input, same output, no side effects.

Caching shines in recursion, where the same smaller problem comes up thousands of times.
=== task
A hiking map is a grid of `rows` × `cols` squares. You start in the top-left corner and may only step **right** or **down** until you reach the bottom-right corner.

1. Write `routes(rows: int, cols: int) -> int` that returns how many different routes there are. If `rows` or `cols` is `1`, there is exactly `1` route. Otherwise it's `routes(rows - 1, cols) + routes(rows, cols - 1)`.
2. Decorate it with `@cache` (or `@lru_cache`). Without a cache, the 20 × 20 map would need billions of calls!
3. Run the program in the starter. It also prints `currsize` from `cache_info()`: how many different sub-maps were solved.

Expected output:

```
3x3 map: 6 routes
12x12 map: 705432 routes
20x20 map: 35345263800 routes
Sub-maps solved: 399
```
=== hint
Import with `from functools import cache` and put `@cache` on the line right above `def routes`.
=== starter
from functools import cache


def routes(rows: int, cols: int) -> int:
    # Your code here
    return 0


for size in [3, 12, 20]:
    print(f"{size}x{size} map: {routes(size, size)} routes")
print(f"Sub-maps solved: {routes.cache_info().currsize if hasattr(routes, 'cache_info') else 0}")
=== solution
from functools import cache


@cache
def routes(rows: int, cols: int) -> int:
    if rows == 1 or cols == 1:
        return 1
    return routes(rows - 1, cols) + routes(rows, cols - 1)


for size in [3, 12, 20]:
    print(f"{size}x{size} map: {routes(size, size)} routes")
print(f"Sub-maps solved: {routes.cache_info().currsize if hasattr(routes, 'cache_info') else 0}")
=== tests
expr | routes() counts routes on small maps | routes(2, 2) == 2 and routes(4, 5) == 35 and routes(1, 9) == 1
expr | routes() is cached | hasattr(routes, "cache_info") and routes.cache_info().hits > 0
expr | routes() handles a big map quickly | routes(25, 25) == __import__("math").comb(48, 24)
code | Uses @cache or @lru_cache | /@(functools\.)?(cache|lru_cache)\b/
output | Prints the route counts | 3x3 map: 6 routes\n12x12 map: 705432 routes\n20x20 map: 35345263800 routes\nSub-maps solved: 399
=== quiz
? What does the **last** line print?
```python
from functools import cache

@cache
def double(n: int) -> int:
    print("computing")
    return n * 2

double(4)
double(4)
double(5)
print(double.cache_info().misses)
```
- `1`
+ `2`
- `3`
> `double(4)` is computed once, then served from the cache. `double(5)` is new, so there are 2 misses and 1 hit.

? Why would `@cache` on `def total(prices: list[float])` fail when you call `total([2.5, 3.0])`?
- `@cache` only works on functions with one argument
+ Lists aren't hashable, so they can't be used as cache keys
- `@cache` only works on recursive functions
> The cache stores answers in a dictionary keyed by the arguments. Pass a tuple instead of a list.

? Which function is **not** safe to cache?
- `def tax(amount: float) -> float: return amount * 0.2`
- `def area(w: int, h: int) -> int: return w * h`
+ `def next_ticket() -> int:` that adds 1 to a global counter and returns it
> `next_ticket()` should give a new value on every call, but a cache would return the first answer forever. Only cache pure functions.
