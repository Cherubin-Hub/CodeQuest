---
title: Adding Items
kind: theory_practice
---
=== theory
Lists can grow! Two **methods** (functions that belong to the list, called with a dot) add items:

- `.append(item)` adds the item to the **end**.
- `.insert(index, item)` puts the item **at** that index and shifts the rest to the right.

```python
queue = ["Sam", "Ria"]
queue.append("Theo")      # ['Sam', 'Ria', 'Theo']
queue.insert(0, "Gus")    # ['Gus', 'Sam', 'Ria', 'Theo']
```

`append` is great inside a loop, building a list one item at a time from an empty start:

```python
evens = []
for n in range(2, 9, 2):
    evens.append(n)
print(evens)   # [2, 4, 6, 8]
```
=== task
1. Append `"Cross the bridge"` to `quest_log`.
2. Insert `"Talk to the elder"` at the **start** of `quest_log`.
3. Use a `for` loop with `range()` and `.append()` to fill `stars` with the numbers `1` to `5`.
4. Print `quest_log`, then `stars`.

Expected output:

```
['Talk to the elder', 'Find the map', 'Cross the bridge']
[1, 2, 3, 4, 5]
```
=== hint
`quest_log.insert(0, "Talk to the elder")`. For the loop: `for n in range(1, 6): stars.append(n)`.
=== starter
quest_log = ["Find the map"]
stars = []

# Your code here

print(quest_log)
print(stars)
=== solution
quest_log = ["Find the map"]
stars = []

quest_log.append("Cross the bridge")
quest_log.insert(0, "Talk to the elder")

for n in range(1, 6):
    stars.append(n)

print(quest_log)
print(stars)
=== tests
code | Uses .append() | /\.append\s*\(/
code | Uses .insert() | /\.insert\s*\(\s*0\s*,/
expr | quest_log is in the right order | quest_log == ["Talk to the elder", "Find the map", "Cross the bridge"]
expr | stars holds 1 to 5 | stars == [1, 2, 3, 4, 5]
output | Prints both lists | ['Talk to the elder', 'Find the map', 'Cross the bridge']\n[1, 2, 3, 4, 5]
