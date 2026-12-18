---
title: Tuples
kind: theory_practice
---
=== theory
A **tuple** is like a list that can never change. You write it with parentheses, and you read it just like a list: indexes, slices, `len()` and `in` all work.

```python
station = ("Lumen", 412, "docked")
print(station[0])        # Lumen
print(station[-1])       # docked
print(len(station))      # 3
print(412 in station)    # True
```

Tuples are **immutable**: there's no `append()`, and `station[2] = "away"` raises a `TypeError`. To "change" one, build a new tuple. `+` joins tuples:

```python
updated = station[:2] + ("away",)
print(updated)           # ('Lumen', 412, 'away')
```

Notice `("away",)`. It's the **comma** that makes a tuple, not the parentheses. `("away")` is just a string in brackets, so a one-item tuple needs a trailing comma.

Why bother? Use a tuple for a small, fixed record whose parts belong together, like a map coordinate `(48, 12)` or a date `(2026, 7, 4)`. Its immutability protects it from accidental changes.
=== task
1. Create a tuple `airlock` holding `3`, `"North"` and `"sealed"`, in that order.
2. Print `Airlock 3 faces North` using indexes.
3. Print `Status: sealed` using a **negative** index.
4. Create a one-item tuple `visitors` holding `"Juno"`, then print `type(visitors)` and `len(visitors)` on one line.
5. Create `reopened`: the first two items of `airlock` joined with a one-item tuple holding `"open"`. Print `reopened`, then print `airlock` to show it never changed.

Expected output:

```
Airlock 3 faces North
Status: sealed
<class 'tuple'> 1
(3, 'North', 'open')
(3, 'North', 'sealed')
```
=== hint
Remember the trailing comma: `("Juno",)`. For step 5, slice with `airlock[:2]` and join with `+`.
=== starter
# Your code here

=== solution
airlock = (3, "North", "sealed")
print(f"Airlock {airlock[0]} faces {airlock[1]}")
print(f"Status: {airlock[-1]}")

visitors = ("Juno",)
print(type(visitors), len(visitors))

reopened = airlock[:2] + ("open",)
print(reopened)
print(airlock)
=== tests
expr | airlock is the right tuple | isinstance(airlock, tuple) and airlock == (3, "North", "sealed")
expr | visitors is a one-item tuple | visitors == ("Juno",)
expr | reopened is a new tuple | reopened == (3, "North", "open")
code | Uses a negative index | /airlock\s*\[\s*-\s*1\s*\]/
output | Prints the airlock report | Airlock 3 faces North\nStatus: sealed\n<class 'tuple'> 1\n(3, 'North', 'open')\n(3, 'North', 'sealed')
=== quiz
? What does this print?
```python
snack = ("cookie")
print(type(snack))
```
- `<class 'tuple'>`
+ `<class 'str'>`
- `<class 'list'>`
> Without a comma, the parentheses just group the value. `("cookie",)` would be a tuple.

? What happens when this runs?
```python
spot = (4, 9)
spot[0] = 7
```
- `spot` becomes `(7, 9)`
- `spot` becomes `(7, 4, 9)`
+ It raises a `TypeError`
> Tuples are immutable, so you can't assign to one of their items.

? What does `print((1, 2) + (3,))` print?
- `(1, 2, (3,))`
+ `(1, 2, 3)`
- `(4, 2)`
> `+` joins two tuples into one new, longer tuple.
