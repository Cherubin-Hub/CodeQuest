---
title: Heaps and Sorted Lists
kind: theory_practice
---
=== theory
Two small modules keep data in order without re-sorting it every time.

**`heapq`** turns a plain list into a **heap**: the smallest item always sits at index `0`. Pushing and popping cost `O(log n)`, so a heap is perfect for a priority queue. Tuples compare item by item, so put the priority first.

```python
import heapq

orders: list[tuple[int, str]] = []
heapq.heappush(orders, (2, "latte"))
heapq.heappush(orders, (1, "espresso"))
heapq.heappush(orders, (3, "cold brew"))
print(heapq.heappop(orders))        # (1, 'espresso')

beans = {"Kenya": 91, "Peru": 86, "Java": 88}
print(heapq.nlargest(2, beans, key=beans.get))   # ['Kenya', 'Java']
```

`nlargest(k, ...)` and `nsmallest(k, ...)` find the top `k` without sorting everything.

**`bisect`** works on a list that is **already sorted**. `bisect_left(items, x)` uses binary search (`O(log n)`) to find the index where `x` belongs, and `insort(items, x)` inserts it there.

```python
import bisect

roast_temps = [190, 205, 220]
print(bisect.bisect_left(roast_temps, 210))   # 2
bisect.insort(roast_temps, 210)
print(roast_temps)                             # [190, 205, 210, 220]
```
=== task
Help the arcade keep things in order.

1. `repair_order(jobs: list[tuple[int, str]]) -> list[str]`: each job is `(urgency, machine)`, where a **lower** number is more urgent. Push the jobs onto a new heap with `heapq.heappush` (don't change `jobs`), then pop them all and return the machine names, most urgent first.
2. `top_players(scores: dict[str, int], k: int) -> list[str]`: return the names of the `k` highest scorers, best first, using `heapq.nlargest`.
3. `insert_time(times: list[float], new: float) -> int`: `times` is sorted from fastest to slowest. Use `bisect.bisect_left` to find where `new` belongs, insert it there, and return its **place**, counting from 1.
4. Run the program in the starter. Expected output:

```
['Claw machine', 'Air hockey', 'Pinball']
['Dev', 'Ben']
3
[41.2, 43.8, 44.1, 47.5]
```
=== hint
For `insert_time`, the place is the index from `bisect_left` plus 1. Insert with `times.insert(index, new)`.
=== starter
import bisect
import heapq


def repair_order(jobs: list[tuple[int, str]]) -> list[str]:
    # Your code here
    return []


def top_players(scores: dict[str, int], k: int) -> list[str]:
    # Your code here
    return []


def insert_time(times: list[float], new: float) -> int:
    # Your code here
    return 0


jobs = [(3, "Pinball"), (1, "Claw machine"), (2, "Air hockey")]
print(repair_order(jobs))
scores = {"Ava": 8800, "Ben": 12450, "Cleo": 9900, "Dev": 15020}
print(top_players(scores, 2))
lap_times = [41.2, 43.8, 47.5]
print(insert_time(lap_times, 44.1))
print(lap_times)
=== solution
import bisect
import heapq


def repair_order(jobs: list[tuple[int, str]]) -> list[str]:
    heap: list[tuple[int, str]] = []
    for job in jobs:
        heapq.heappush(heap, job)
    order = []
    while heap:
        _, machine = heapq.heappop(heap)
        order.append(machine)
    return order


def top_players(scores: dict[str, int], k: int) -> list[str]:
    return heapq.nlargest(k, scores, key=scores.get)


def insert_time(times: list[float], new: float) -> int:
    index = bisect.bisect_left(times, new)
    times.insert(index, new)
    return index + 1


jobs = [(3, "Pinball"), (1, "Claw machine"), (2, "Air hockey")]
print(repair_order(jobs))
scores = {"Ava": 8800, "Ben": 12450, "Cleo": 9900, "Dev": 15020}
print(top_players(scores, 2))
lap_times = [41.2, 43.8, 47.5]
print(insert_time(lap_times, 44.1))
print(lap_times)
=== tests
expr | repair_order() returns the most urgent machines first and leaves jobs alone | (lambda j: repair_order(j) == ["Racer", "Skeeball", "Dance pad", "Jukebox"] and j[0] == (5, "Jukebox"))([(5, "Jukebox"), (2, "Skeeball"), (4, "Dance pad"), (1, "Racer")])
expr | top_players() returns the k best names | top_players({"Ida": 50, "Max": 90, "Noor": 70, "Oli": 10}, 3) == ["Max", "Noor", "Ida"]
expr | insert_time() keeps the list sorted and returns the place | (lambda t: insert_time(t, 30.0) == 1 and insert_time(t, 99.9) == 4 and t == [30.0, 31.5, 33.0, 99.9])([31.5, 33.0])
code | Uses heapq and bisect | /heapq\.(heappush|heapify)[\s\S]*bisect\.(bisect_left|bisect|insort)|bisect\.(bisect_left|bisect|insort)[\s\S]*heapq\.(heappush|heapify)/
output | Prints the arcade results | ['Claw machine', 'Air hockey', 'Pinball']\n['Dev', 'Ben']\n3\n[41.2, 43.8, 44.1, 47.5]
=== quiz
? What does this print?
```python
import heapq
h: list[int] = []
for n in [7, 2, 9, 4]:
    heapq.heappush(h, n)
print(heapq.heappop(h), heapq.heappop(h))
```
- `7 2`
+ `2 4`
- `9 7`
> A heap always pops its smallest item: first `2`, then `4`.

? You push `(priority, name)` tuples onto a heap. Which one pops first?
- `(3, "mop floor")`
+ `(1, "wipe tables")`
- `(2, "empty bins")`
> Tuples compare by their first item first, and the heap pops the smallest: priority `1`.

? What must be true before you call `bisect.insort(items, x)`?
- `items` must be a heap
+ `items` must already be sorted
- `items` must not contain `x` yet
> Binary search only works on sorted data. On an unsorted list, `insort` puts `x` in a meaningless place.
