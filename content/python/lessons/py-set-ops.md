---
title: Set Operations
kind: theory_practice
---
=== theory
Sets really shine when you compare two groups. Python gives you four operators, borrowed from maths:

| Operator | Method | Result |
|----------|--------|--------|
| `a \| b` | `a.union(b)` | in **either** set (union) |
| `a & b` | `a.intersection(b)` | in **both** sets (intersection) |
| `a - b` | `a.difference(b)` | in `a` but **not** in `b` (difference) |
| `a ^ b` | `a.symmetric_difference(b)` | in **exactly one** of them (symmetric difference) |

```python
mon = {"Ivy", "Raf", "Noor"}
tue = {"Noor", "Ivy", "Teo"}
print(sorted(mon & tue))   # ['Ivy', 'Noor']
print(sorted(mon - tue))   # ['Raf']
print(sorted(mon ^ tue))   # ['Raf', 'Teo']
print(len(mon | tue))      # 4
```

Each operation builds a **new** set and leaves `mon` and `tue` unchanged. Order matters only for difference: `tue - mon` is `{'Teo'}`, not `{'Raf'}`.

The operators need sets on both sides. The methods are more relaxed and accept any list as the argument, so `mon.union(["Zed"])` works too.
=== task
Two friends picked the bands they want to see at a music festival.

1. Create `both` (bands both friends picked), `either` (bands at least one picked), `only_maya` (Maya's picks that Leo didn't choose) and `just_one` (bands only one of them picked). Use the operators `&`, `|`, `-` and `^`.
2. Write `shared_count(a, b)` that returns how many items two sets have in common.
3. The starter prints the results.

Expected output:

```
Both: ['Moss Choir', 'The Comets']
Either: 6 bands
Only Maya: ['Neon Fox', 'Sunday Static']
Just one: ['Neon Fox', 'Paper Kites', 'Sunday Static', 'Velvet Owls']
Shared: 2
```
=== hint
Each answer is one operator between `maya` and `leo`. For `shared_count`, take the `len()` of an intersection.
=== starter
maya = {"The Comets", "Neon Fox", "Moss Choir", "Sunday Static"}
leo = {"Moss Choir", "Paper Kites", "The Comets", "Velvet Owls"}

# 1. Create both, either, only_maya and just_one
both = set()
either = set()
only_maya = set()
just_one = set()


def shared_count(a, b):
    # Your code here
    pass


print(f"Both: {sorted(both)}")
print(f"Either: {len(either)} bands")
print(f"Only Maya: {sorted(only_maya)}")
print(f"Just one: {sorted(just_one)}")
print(f"Shared: {shared_count(maya, leo)}")
=== solution
maya = {"The Comets", "Neon Fox", "Moss Choir", "Sunday Static"}
leo = {"Moss Choir", "Paper Kites", "The Comets", "Velvet Owls"}

both = maya & leo
either = maya | leo
only_maya = maya - leo
just_one = maya ^ leo


def shared_count(a, b):
    return len(a & b)


print(f"Both: {sorted(both)}")
print(f"Either: {len(either)} bands")
print(f"Only Maya: {sorted(only_maya)}")
print(f"Just one: {sorted(just_one)}")
print(f"Shared: {shared_count(maya, leo)}")
=== tests
expr | both and either are right | both == {"The Comets", "Moss Choir"} and len(either) == 6
expr | only_maya and just_one are right | only_maya == {"Neon Fox", "Sunday Static"} and just_one == {"Neon Fox", "Sunday Static", "Paper Kites", "Velvet Owls"}
expr | shared_count() counts common items | shared_count({1, 2, 3, 4}, {3, 4, 5}) == 2 and shared_count({"a"}, {"b"}) == 0
code | Uses the set operators | /maya\s*&\s*leo[\s\S]*maya\s*\|\s*leo[\s\S]*maya\s*-\s*leo[\s\S]*maya\s*\^\s*leo/
output | Prints the comparison | Both: ['Moss Choir', 'The Comets']\nEither: 6 bands\nOnly Maya: ['Neon Fox', 'Sunday Static']\nJust one: ['Neon Fox', 'Paper Kites', 'Sunday Static', 'Velvet Owls']\nShared: 2
=== quiz
? What does this print?
```python
a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b))
```
- `[3]`
+ `[1, 2, 3, 4]`
- `[1, 2, 3, 3, 4]`
> `|` is the union: every item from either set, each kept once.

? Given `red = {"Ana", "Bo"}` and `blue = {"Bo", "Cy"}`, which expression gives `{"Cy"}`?
- `red - blue`
+ `blue - red`
- `red ^ blue`
> Difference keeps items from the left set that aren't in the right one. `red ^ blue` would give `{"Ana", "Cy"}`.

? What does `{"x", "y"} & {"z"}` give?
- `{"x", "y", "z"}`
- `None`
+ An empty set, `set()`
> There are no items in both sets, so the intersection is empty.
