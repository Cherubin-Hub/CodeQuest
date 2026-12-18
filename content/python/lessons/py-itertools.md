---
title: The itertools Toolkit
kind: theory_practice
---
=== theory
The `itertools` module is a box of ready-made, lazy iterator tools. Five favorites:

| Tool | What it gives you |
|---|---|
| `count(10, 2)` | 10, 12, 14, ... forever |
| `islice(it, 3)` | the first 3 items of any iterator, even an endless one |
| `chain(a, b)` | everything from `a`, then everything from `b` |
| `combinations(items, 2)` | every pair, as tuples, each pair once |
| `groupby(items, key=...)` | runs of neighbouring items that share a key |

```python
from itertools import count, islice, groupby

print(list(islice(count(1, 3), 4)))   # [1, 4, 7, 10]

rooms = [("lab", "Ida"), ("dock", "Max"), ("lab", "Uma")]
rooms.sort(key=lambda r: r[0])
for room, crew in groupby(rooms, key=lambda r: r[0]):
    print(room, [name for _, name in crew])
```

```
[1, 4, 7, 10]
dock ['Max']
lab ['Ida', 'Uma']
```

The big gotcha: `groupby` only groups items that are **next to each other**. Sort by the same key first, or one group can show up several times. Each group (`crew` above) is itself a one-shot iterator.
=== task
A farmers' market plans its day. `chain`, `count`, `groupby`, `islice` and `combinations` are already imported.

1. `stalls`: a list of all the `morning` stalls followed by all the `afternoon` stalls, using `chain`.
2. `numbers`: the first three ticket numbers from `count(100, 5)`, as a list, using `islice`.
3. Sort `stalls` by category, then use `groupby` to print each category and its stall names, like `fruit: apples, pears, plums`. Within a category, keep the order the stalls have in `stalls`.
4. `bundles`: a list of every pair from `["jam", "bread", "cheese"]`, using `combinations`.

Keep the given `print` lines. Expected output:

```
6 stalls
Tickets: [100, 105, 110]
fruit: apples, pears, plums
pantry: honey
veg: kale, leeks
[('jam', 'bread'), ('jam', 'cheese'), ('bread', 'cheese')]
```
=== hint
`sorted(stalls, key=lambda s: s[1])` keeps equal categories in their original order. Then `", ".join(name for name, _ in group)`.
=== starter
from itertools import chain, combinations, count, groupby, islice

morning = [("apples", "fruit"), ("kale", "veg"), ("pears", "fruit")]
afternoon = [("leeks", "veg"), ("plums", "fruit"), ("honey", "pantry")]

# 1. All stalls, using chain
stalls = []
print(len(stalls), "stalls")

# 2. The first three ticket numbers, using islice and count(100, 5)
numbers = []
print("Tickets:", numbers)

# 3. Group the stalls by category and print each group


# 4. Every pair of bundle items, using combinations
bundles = []
print(bundles)
=== solution
from itertools import chain, combinations, count, groupby, islice

morning = [("apples", "fruit"), ("kale", "veg"), ("pears", "fruit")]
afternoon = [("leeks", "veg"), ("plums", "fruit"), ("honey", "pantry")]

stalls = list(chain(morning, afternoon))
print(len(stalls), "stalls")

numbers = list(islice(count(100, 5), 3))
print("Tickets:", numbers)

by_category = sorted(stalls, key=lambda s: s[1])
for category, group in groupby(by_category, key=lambda s: s[1]):
    print(f"{category}: {', '.join(name for name, _ in group)}")

bundles = list(combinations(["jam", "bread", "cheese"], 2))
print(bundles)
=== tests
expr | stalls holds both lists in order | stalls == morning + afternoon
expr | numbers and bundles are right | numbers == [100, 105, 110] and bundles == [("jam", "bread"), ("jam", "cheese"), ("bread", "cheese")]
code | Uses chain and islice over count | /chain\s*\([\s\S]*islice\s*\(\s*(itertools\.)?count\s*\(/
code | Uses groupby | /groupby\s*\(/
output | Prints the market plan | 6 stalls\nTickets: [100, 105, 110]\nfruit: apples, pears, plums\npantry: honey\nveg: kale, leeks\n[('jam', 'bread'), ('jam', 'cheese'), ('bread', 'cheese')]
=== quiz
? What does this print?
```python
from itertools import islice, count
print(list(islice(count(5), 3)))
```
- `[5, 6, 7, 8]`
+ `[5, 6, 7]`
- It never finishes, because `count()` is endless
> `islice` takes only 3 items, so the endless `count` is never asked for more.

? Why sort before using `groupby`?
- `groupby` raises an error on unsorted data
+ It only groups neighbouring items, so unsorted data can split one key into several groups
- Sorting makes `groupby` return a dict
> `groupby` starts a new group every time the key changes. Sorting puts equal keys next to each other.

? How many tuples does `combinations(["a", "b", "c", "d"], 2)` give?
- 4
+ 6
- 12
> Every pair once, in any order: ab, ac, ad, bc, bd, cd. `("b", "a")` doesn't count again.
