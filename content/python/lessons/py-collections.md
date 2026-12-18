---
title: Counter and defaultdict
kind: theory_practice
---
=== theory
The `collections` module has upgraded dicts for two jobs you've already done by hand.

**`Counter`** counts things. Give it any list (or string) and it tallies every item:

```python
from collections import Counter

votes = Counter(["jazz", "rock", "jazz", "folk", "jazz", "rock"])
print(votes["jazz"])           # 3
print(votes["polka"])          # 0, no KeyError
print(votes.most_common(2))    # [('jazz', 3), ('rock', 2)]
votes["folk"] += 1             # update a count like a dict
```

`most_common(n)` returns a list of `(item, count)` tuples, biggest first.

**`defaultdict`** builds a missing value for you the first time you use a key. You tell it **how** to build that value, by passing a function such as `list` or `int` (no parentheses):

```python
from collections import defaultdict

by_stage = defaultdict(list)
by_stage["Main"].append("The Comets")   # no need to create the list first
by_stage["Main"].append("Low Tide")
print(dict(by_stage))   # {'Main': ['The Comets', 'Low Tide']}
```

That replaces the old "if the key is missing, create an empty list" dance. `dict(...)` turns it back into a plain dict for printing.
=== task
A farmers' market logged today's `sales` and which `stalls` sell which products.

1. Import `Counter` and `defaultdict` from `collections`.
2. Create `counts = Counter(sales)`, then print `counts.most_common(2)` and `counts["plums"]`.
3. Create `by_stall = defaultdict(list)` and loop over `stalls` (pairs of stall name and product), appending each product to its stall. Print `dict(by_stall)`.
4. Write `top_seller(items)` that returns the single most common item in a list, using `Counter`. Print `top_seller(sales)`.

Expected output:

```
[('apples', 3), ('honey', 2)]
0
{'Green Acre': ['apples', 'pears'], 'Bee Happy': ['honey', 'candles'], 'Jar & Co': ['jam']}
apples
```
=== hint
`most_common(1)` gives a list with one `(item, count)` tuple, so `[0][0]` is the item. For the stalls, `for stall, product in stalls:`.
=== starter
sales = ["apples", "honey", "apples", "pears", "honey", "apples", "jam"]
stalls = [
    ("Green Acre", "apples"),
    ("Bee Happy", "honey"),
    ("Green Acre", "pears"),
    ("Jar & Co", "jam"),
    ("Bee Happy", "candles"),
]

# Your code here
=== solution
from collections import Counter, defaultdict

sales = ["apples", "honey", "apples", "pears", "honey", "apples", "jam"]
stalls = [
    ("Green Acre", "apples"),
    ("Bee Happy", "honey"),
    ("Green Acre", "pears"),
    ("Jar & Co", "jam"),
    ("Bee Happy", "candles"),
]

counts = Counter(sales)
print(counts.most_common(2))
print(counts["plums"])

by_stall = defaultdict(list)
for stall, product in stalls:
    by_stall[stall].append(product)
print(dict(by_stall))


def top_seller(items):
    return Counter(items).most_common(1)[0][0]


print(top_seller(sales))
=== tests
expr | counts is a Counter of sales | isinstance(counts, Counter) and counts["apples"] == 3 and counts["jam"] == 1
expr | by_stall groups products with defaultdict | isinstance(by_stall, defaultdict) and by_stall["Bee Happy"] == ["honey", "candles"] and by_stall["Green Acre"] == ["apples", "pears"]
expr | top_seller finds the most common item | top_seller(["tea", "mug", "tea", "cup"]) == "tea" and top_seller(["map"]) == "map"
code | Uses defaultdict(list) | /defaultdict\s*\(\s*list\s*\)/
output | Prints the market report | [('apples', 3), ('honey', 2)]\n0\n{'Green Acre': ['apples', 'pears'], 'Bee Happy': ['honey', 'candles'], 'Jar & Co': ['jam']}\napples
=== quiz
? What does this print?
```python
from collections import Counter
print(Counter("banana")["a"])
```
- `1`
+ `3`
- `KeyError`
> A string is a sequence of letters, so `Counter` tallies each letter. "banana" has three a's.

? What does this print?
```python
from collections import defaultdict
stock = defaultdict(int)
stock["figs"] += 2
print(stock["figs"], stock["kale"])
```
- `2` and then a `KeyError`
+ `2 0`
- `2 None`
> `int()` returns `0`, so every missing key starts at 0. That's why `+= 2` works on a brand-new key.

? What does `Counter(["a", "b", "a"]).most_common(1)` return?
- `"a"`
- `("a", 2)`
+ `[('a', 2)]`
> `most_common` always returns a **list** of `(item, count)` tuples, even when you ask for just one.
