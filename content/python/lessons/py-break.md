---
title: Stopping Early with break
kind: theory_practice
---
=== theory
`break` jumps out of a loop immediately, even if the loop still had rounds left. It is handy when you are searching for something and can stop once you find it.

```python
for door in range(1, 10):
    print(f"Checking door {door}")
    if door == 3:
        print("Treasure found!")
        break
print("Search over")
```

This checks doors 1, 2 and 3, then stops — doors 4 to 9 are never checked.

`break` also lets you write `while True:` loops that would otherwise run forever:

```python
hp = 50
while True:
    hp -= 20
    if hp <= 0:
        break
```

`break` only exits the loop it is directly inside.
=== task
Find the **first** number from 1 to 50 that is divisible by both `6` and `7`. Loop with `for n in range(1, 51)`, and when you find it, store it in `found`, print `Found: N` and `break`.

Expected output:

```
Found: 42
```
=== hint
Use `%` twice, joined with `and`, to test for 6 and for 7. When both are true: store `n` in `found`, print, and only then `break`.
=== starter
found = None
# Your code here

=== solution
found = None
for n in range(1, 51):
    if n % 6 == 0 and n % 7 == 0:
        found = n
        print(f"Found: {n}")
        break
=== tests
code | Uses break | /\bbreak\b/
code | Uses a for loop | /\bfor\b/
expr | found is 42 | found == 42
output | Prints only the first match | Found: 42
=== quiz
? What does this print?
```python
for n in range(1, 6):
    if n == 3:
        break
    print(n)
```
+ `1` and `2`
- `1`, `2` and `3`
- `1`, `2`, `4` and `5`
> In round 3, `break` leaves the loop before the `print()` line, and no later rounds happen.

? What does `break` do?
+ It leaves the loop straight away
- It skips to the next round of the loop
- It stops the whole program
> `break` only ends the loop. The code after the loop still runs.

? How does a `while True:` loop stop?
- It stops by itself after the last line inside it
+ A `break` inside it runs
- It never runs, because `True` is not a comparison
> `while True:` would repeat forever, so you need a `break` inside an `if` to get out.
