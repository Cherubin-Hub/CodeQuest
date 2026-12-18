---
title: Recap: Performance & Algorithms
kind: mastery
---
=== theory
Quick recap of your speed toolkit:

- **Big-O** counts how steps grow: a loop inside a loop is `O(n^2)`.
- `x in some_list` scans (`O(n)`); `x in some_set` jumps straight there (`O(1)`).
- `Counter` or a dict counts everything in one pass; `list.count()` inside a loop rescans the list each time.
- `deque`, `heapq`, `bisect` and `@cache` each remove a different kind of repeated work.

The golden rule: make it faster **without** changing what it returns.
=== task
The farmers' market app has two slow functions. Rewrite them so they're fast, keeping the **same names, parameters and results**.

1. `shared_vendors(monday: list[str], saturday: list[str]) -> list[str]` returns the vendors who appear on both days, in Monday's order, each name once. Use **sets** for the membership checks instead of searching lists.
2. `top_stalls(visits: list[str], k: int) -> list[str]` returns the `k` most visited stalls, most visits first; ties keep the order in which the stalls first appear in `visits`. Count all visits in **one pass** (a `Counter` and `most_common(k)` do exactly this). Don't call `.count()`.
3. Keep the program at the bottom. Its output must stay:

```
['Honey Hive', 'Green Acres']
['Bread Barn', 'Honey Hive']
```
=== hint
For `shared_vendors`, keep two sets: `saturday_set` for the check and `seen` for names you've already added. `Counter(visits).most_common(k)` gives `(name, count)` pairs.
=== starter
from collections import Counter


def shared_vendors(monday: list[str], saturday: list[str]) -> list[str]:
    result = []
    for vendor in monday:
        if vendor in saturday and vendor not in result:
            result.append(vendor)
    return result


def top_stalls(visits: list[str], k: int) -> list[str]:
    names = []
    for stall in visits:
        if stall not in names:
            names.append(stall)
    ranked = sorted(names, key=lambda name: visits.count(name), reverse=True)
    return ranked[:k]


monday = ["Honey Hive", "Pickle Pals", "Green Acres", "Honey Hive"]
saturday = ["Green Acres", "Bread Barn", "Honey Hive"]
print(shared_vendors(monday, saturday))
visits = ["Bread Barn", "Honey Hive", "Bread Barn", "Jam Jar", "Honey Hive", "Bread Barn"]
print(top_stalls(visits, 2))
=== solution
from collections import Counter


def shared_vendors(monday: list[str], saturday: list[str]) -> list[str]:
    saturday_set = set(saturday)
    seen: set[str] = set()
    result = []
    for vendor in monday:
        if vendor in saturday_set and vendor not in seen:
            seen.add(vendor)
            result.append(vendor)
    return result


def top_stalls(visits: list[str], k: int) -> list[str]:
    return [stall for stall, _ in Counter(visits).most_common(k)]


monday = ["Honey Hive", "Pickle Pals", "Green Acres", "Honey Hive"]
saturday = ["Green Acres", "Bread Barn", "Honey Hive"]
print(shared_vendors(monday, saturday))
visits = ["Bread Barn", "Honey Hive", "Bread Barn", "Jam Jar", "Honey Hive", "Bread Barn"]
print(top_stalls(visits, 2))
=== tests
expr | shared_vendors() keeps Monday's order without duplicates | shared_vendors(["Figs", "Kale", "Figs", "Nuts", "Okra"], ["Okra", "Figs", "Plums"]) == ["Figs", "Okra"] and shared_vendors([], ["Figs"]) == []
expr | top_stalls() ranks by visits and keeps first-seen order on ties | top_stalls(["Tea", "Pie", "Pie", "Tea", "Cod", "Cod", "Cod"], 3) == ["Cod", "Tea", "Pie"] and top_stalls(["Yam"], 5) == ["Yam"]
code | Uses a set for membership checks | /set\s*\(/
nocode | Doesn't rescan with .count() | /\.count\s*\(/
output | Prints the same results as before | ['Honey Hive', 'Green Acres']\n['Bread Barn', 'Honey Hive']
