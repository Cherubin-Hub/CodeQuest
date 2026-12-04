---
title: sort() vs sorted()
kind: theory_practice
---
=== theory
Python gives you two ways to put a list in order, and the difference matters:

| Tool | Changes the original? | Gives back |
|---|---|---|
| `my_list.sort()` | yes, sorts in place | `None` |
| `sorted(my_list)` | no | a **new** sorted list |

```python
pets = ["Mochi", "Biscuit", "Zed", "Luna"]
in_order = sorted(pets)
print(in_order)  # ['Biscuit', 'Luna', 'Mochi', 'Zed']
print(pets)      # ['Mochi', 'Biscuit', 'Zed', 'Luna'] (untouched)

pets.sort(reverse=True)
print(pets)      # ['Zed', 'Mochi', 'Luna', 'Biscuit']
```

Numbers sort smallest to largest, strings alphabetically. Add `reverse=True` to either one to flip the order.

Watch out for this classic trap: `pets = pets.sort()` leaves `pets` as `None`, because `sort()` returns nothing. Call it on its own line instead.
=== task
1. Create `ranked`, a **new** list with `scores` from highest to lowest, using `sorted()` with `reverse=True`.
2. Print `scores` (still in its original order), then print `ranked`.
3. Sort `scores` itself from lowest to highest with `.sort()` and print it again.

Expected output:

```
[42, 17, 88, 63, 25]
[88, 63, 42, 25, 17]
[17, 25, 42, 63, 88]
```
=== hint
`ranked = sorted(scores, reverse=True)`, and later `scores.sort()` on its own line.
=== starter
scores = [42, 17, 88, 63, 25]

# Your code here
=== solution
scores = [42, 17, 88, 63, 25]

ranked = sorted(scores, reverse=True)
print(scores)
print(ranked)

scores.sort()
print(scores)
=== tests
output | Prints original, ranked and sorted lists | [42, 17, 88, 63, 25]\n[88, 63, 42, 25, 17]\n[17, 25, 42, 63, 88]
code | Uses sorted() | /\bsorted\s*\(/
code | Uses reverse=True | /reverse\s*=\s*True/
code | Uses .sort() | /\.sort\s*\(/
expr | ranked is highest to lowest | ranked == [88, 63, 42, 25, 17]
