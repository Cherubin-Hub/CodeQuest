## Big-O at a glance
| Big-O | Shape | Typical code |
|---|---|---|
| `O(1)` | constant | `items[0]`, `len(items)`, `key in my_dict` |
| `O(log n)` | logarithmic | `heapq.heappush`, `bisect.bisect_left` |
| `O(n)` | linear | one loop, `x in my_list`, `sum(items)` |
| `O(n log n)` | sorting | `sorted(items)` |
| `O(n^2)` | quadratic | a loop inside a loop over the same data |

## Pick the right structure
```python
codes = set(valid_codes)      # build once...
"A17" in codes                # ...then O(1) lookups

from collections import deque
line = deque(["ana", "bo"])
line.append("cy")             # join the back
line.popleft()                # leave the front: O(1), unlike list.pop(0)
```

## Count in one pass
```python
from collections import Counter
Counter(visits).most_common(3)   # [(name, count), ...], ties in first-seen order
```

## Memoize with functools
```python
from functools import cache, lru_cache

@cache                        # remembers every answer
def routes(rows: int, cols: int) -> int: ...

@lru_cache(maxsize=256)       # keeps the 256 most recent
def price(zone: int) -> float: ...

routes.cache_info()           # CacheInfo(hits=..., misses=..., maxsize=..., currsize=...)
routes.cache_clear()
```
Arguments must be hashable (no lists or dicts). Only cache pure functions.

## heapq: smallest first
```python
import heapq
jobs: list[tuple[int, str]] = []
heapq.heappush(jobs, (2, "restock"))
heapq.heappop(jobs)                    # smallest tuple
heapq.heapify(numbers)                 # turn a list into a heap in place
heapq.nlargest(3, scores, key=scores.get)
heapq.nsmallest(2, prices)
```

## bisect: sorted lists
```python
import bisect
temps = [190, 205, 220]                # must already be sorted
bisect.bisect_left(temps, 210)         # 2: where 210 belongs
bisect.insort(temps, 210)              # insert and stay sorted
```
