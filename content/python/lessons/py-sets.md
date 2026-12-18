---
title: Sets
kind: theory_practice
---
=== theory
A **set** is a collection where every item appears **only once**. Duplicates simply vanish:

```python
badges = {"gold", "silver", "gold"}
print(len(badges))   # 2
```

Make an empty set with `set()`, because `{}` creates an empty dict. `set(some_list)` turns a list into a set.

| Action | Code |
|--------|------|
| Add an item | `badges.add("bronze")` (no effect if it's already there) |
| Remove, must exist | `badges.remove("gold")` (`KeyError` if missing) |
| Remove if present | `badges.discard("ruby")` (never fails) |
| Check membership | `"silver" in badges` |
| Count items | `len(badges)` |

Sets have **no order** and no indexes, so `badges[0]` is an error. When you print a set, the items can come out in any order. For a neat, predictable result, print `sorted(badges)`, which gives back a sorted list:

```python
print(sorted({"pear", "fig", "apple"}))   # ['apple', 'fig', 'pear']
```

Checking `in` on a set is also very fast, even with thousands of items.
=== task
A museum passport collects one stamp per room, however many times you visit it.

1. Create an empty set `stamps`, then loop over `visits` and `add()` each room.
2. Print `Unique rooms: 4` using `len()`.
3. The Space room closed: `remove("Space")`. The visitor never got a Gift Shop stamp, so call `discard("Gift Shop")` (it must not crash).
4. Print `sorted(stamps)`, then print `Has Gems? True` using `in`.

Expected output:

```
Unique rooms: 4
['Egypt', 'Fossils', 'Gems']
Has Gems? True
```
=== hint
Start with `stamps = set()`, not `stamps = {}`. Print `sorted(stamps)` so the order is always the same.
=== starter
visits = ["Fossils", "Egypt", "Fossils", "Space", "Egypt", "Gems"]

# Your code here

=== solution
visits = ["Fossils", "Egypt", "Fossils", "Space", "Egypt", "Gems"]

stamps = set()
for room in visits:
    stamps.add(room)

print(f"Unique rooms: {len(stamps)}")

stamps.remove("Space")
stamps.discard("Gift Shop")

print(sorted(stamps))
print(f"Has Gems? {'Gems' in stamps}")
=== tests
expr | stamps is a set of the right rooms | isinstance(stamps, set) and stamps == {"Fossils", "Egypt", "Gems"}
code | Adds with add() | /stamps\.add\s*\(/
code | Uses remove() | /stamps\.remove\s*\(/
code | Uses discard() | /stamps\.discard\s*\(/
output | Prints the passport summary | Unique rooms: 4\n['Egypt', 'Fossils', 'Gems']\nHas Gems? True
=== quiz
? What does this print?
```python
seen = {"owl", "fox", "owl", "elk", "fox"}
print(len(seen))
```
- `5`
+ `3`
- `2`
> A set keeps each item once, so only `owl`, `fox` and `elk` remain.

? What is the difference between `remove()` and `discard()`?
- `discard()` removes every copy of the item, `remove()` only one
+ `remove()` raises a `KeyError` if the item is missing, `discard()` does nothing
- There is no difference
> Sets never hold copies. The only difference is what happens when the item isn't there.

? Which line creates an **empty set**?
- `tags = {}`
+ `tags = set()`
- `tags = []`
> `{}` is an empty dict and `[]` is an empty list. Only `set()` makes an empty set.
