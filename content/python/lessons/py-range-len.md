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

Remember from Adding Items: changing a list's items inside a function changes the original list, so a function like that needs no `return`.
=== task
Write a function `boost(values)` that adds `50` to every value **below 100** in the list, changing the list in place (no `return` needed).

The starter calls `boost(xp)` and prints the list. Expected output:

```
[120, 95, 300, 130]
```
=== hint
Loop over the indexes with `range(len(___))`. Inside the loop, check the item at index `i`, and when it is below `100`, add to `values[i]` with `+=` so the list itself changes.
=== starter
def boost(values):
    pass  # placeholder: replace this with your code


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
=== quiz
? What does this print?
```python
hp = [10, 20]
for h in hp:
    h += 5
print(hp)
```
+ `[10, 20]`
- `[15, 25]`
- An error
> `h += 5` only gives the loop variable `h` a new value. The items in the list stay the same; to change them you need `hp[i]`.

? If `len(items)` is `4`, which indexes does `range(len(items))` give?
+ `0, 1, 2, 3`
- `1, 2, 3, 4`
- `0, 1, 2, 3, 4`
> `range(4)` starts at `0` and stops **before** `4`, which matches the four indexes exactly.

? What does this print?
```python
def double_all(nums):
    for i in range(len(nums)):
        nums[i] *= 2

points = [1, 5]
double_all(points)
print(points)
```
- `[1, 5]`
+ `[2, 10]`
- `None`
> `nums[i] *= 2` changes the items of the list itself, and `nums` is the same list as `points`. No `return` is needed.
