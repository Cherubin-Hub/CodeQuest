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
Check `n % 6 == 0 and n % 7 == 0`. Set `found = n`, print, then `break`.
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
