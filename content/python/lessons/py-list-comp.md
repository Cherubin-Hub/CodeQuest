---
title: List Comprehensions
kind: theory_practice
---
=== theory
You often build a new list by looping over an old one and appending a changed value each time:

```python
cups = [2, 5, 3]
doubled = []
for c in cups:
    doubled.append(c * 2)
```

A **list comprehension** does the same job in one line. Read it as "give me `c * 2` for every `c` in `cups`":

```python
doubled = [c * 2 for c in cups]
print(doubled)
```

```
[4, 10, 6]
```

The pattern is `[expression for item in iterable]`. The expression can be anything that works on one item: maths, a string method, an f-string or a function call.

```python
roasts = ["dark", "medium"]
print([r.upper() for r in roasts])
print([f"{r} blend" for r in roasts])
```

```
['DARK', 'MEDIUM']
['dark blend', 'medium blend']
```

The original list is never changed: you always get a **new** list back. The loop variable (`c`, `r`) only exists inside the brackets.
=== task
A coffee roaster weighs its bean bags in kilograms.

1. Create `grams` with a list comprehension that turns every weight in `bags_kg` into grams (`int(kg * 1000)`).
2. Write a function `roast_labels(beans)` that **returns** a new list where each bean name becomes `"Roast: <Name>"`, using `.title()` on the name. Use a list comprehension, not `.append()`.

The starter prints both. Expected output:

```
[250, 1000, 500, 2000]
['Roast: Ethiopia', 'Roast: Colombia', 'Roast: Kenya Peaberry']
```
=== hint
`[int(kg * 1000) for kg in bags_kg]`. In the function, return `[f"Roast: {...}" for bean in beans]`.
=== starter
bags_kg = [0.25, 1.0, 0.5, 2.0]
beans = ["ethiopia", "colombia", "kenya peaberry"]

grams = []  # replace with a list comprehension


def roast_labels(beans):
    # Your code here
    return []


print(grams)
print(roast_labels(beans))
=== solution
bags_kg = [0.25, 1.0, 0.5, 2.0]
beans = ["ethiopia", "colombia", "kenya peaberry"]

grams = [int(kg * 1000) for kg in bags_kg]


def roast_labels(beans):
    return [f"Roast: {bean.title()}" for bean in beans]


print(grams)
print(roast_labels(beans))
=== tests
expr | grams holds the weights in grams | grams == [250, 1000, 500, 2000]
expr | roast_labels() works on any list | roast_labels(["java", "sumatra gold"]) == ["Roast: Java", "Roast: Sumatra Gold"] and roast_labels([]) == []
code | Uses a list comprehension | /\[[^\]]+\bfor\s+\w+\s+in\s+/
nocode | No .append() | /\.append\s*\(/
output | Prints both lists | [250, 1000, 500, 2000]\n['Roast: Ethiopia', 'Roast: Colombia', 'Roast: Kenya Peaberry']
=== quiz
? What does this print?
```python
stamps = [1, 2, 3]
print([s * 10 for s in stamps])
```
- `[1, 2, 3, 10]`
+ `[10, 20, 30]`
- `60`
- `[[1, 2, 3] * 10]`
> The expression `s * 10` runs once for each item, and the results are collected in a new list.

? After `tidy = [n.strip() for n in names]` runs, what happens to `names`?
- Its items are stripped in place
+ Nothing: it stays exactly as it was
- It becomes empty
> A comprehension always builds a **new** list. The list you loop over is left untouched.

? Which comprehension gives `['MAP', 'KEY']` from `items = ["map", "key"]`?
- `[items.upper() for i in items]`
- `[for i in items: i.upper()]`
+ `[i.upper() for i in items]`
> The expression comes first, then `for item in iterable`. The expression uses the loop variable `i`, not the whole list.
