---
title: Looping with range(len())
kind: theory_practice
---
=== theory
Here's a sneaky trap. This loop does **not** change the list:

```python
hp = [20, 50, 10]
for h in hp:
    h += 5        # only changes the loop variable h
print(hp)         # still [20, 50, 10]
```

To change items you need their **index**, so you can write `hp[i] = ...`. Combine `range()` with `len()` to loop over every index:

```python
hp = [20, 50, 10]
for i in range(len(hp)):
    hp[i] += 5
print(hp)   # [25, 55, 15]
```

`len(hp)` is `3`, so `range(3)` gives the indexes `0`, `1` and `2`. Use this pattern whenever you need to **update** items in place.
=== task
Write a function `boost(values)` that adds `50` to every value **below 100** in the list, changing the list in place (no `return` needed).

The starter calls `boost(xp)` and prints the list. Expected output:

```
[120, 95, 300, 130]
```
=== hint
`for i in range(len(values)):` then `if values[i] < 100: values[i] += 50`.
=== starter
def boost(values):
    # Your code here
    pass


xp = [120, 45, 300, 80]
boost(xp)
print(xp)
=== solution
def boost(values):
    for i in range(len(values)):
        if values[i] < 100:
            values[i] += 50


xp = [120, 45, 300, 80]
boost(xp)
print(xp)
=== tests
code | Uses range(len(...)) | /range\s*\(\s*len\s*\(/
expr | boost() changes another list in place | (lambda v: (boost(v), v)[1] == [100, 100, 60])([100, 50, 10])
expr | boost() leaves big values alone | (lambda v: (boost(v), v)[1] == [500, 149])([500, 99])
output | Prints the boosted list | [120, 95, 300, 130]
