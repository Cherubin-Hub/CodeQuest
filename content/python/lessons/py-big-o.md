---
title: Counting Steps with Big-O
kind: theory_practice
---
=== theory
How fast is your code? Seconds depend on the computer, so programmers count **steps** instead and ask how the count grows as the input grows. That growth is written in **Big-O** notation.

| Big-O | Name | Example | 1,000 items |
|---|---|---|---|
| `O(1)` | constant | `prices[0]`, `len(prices)` | 1 step |
| `O(n)` | linear | one loop over the list | 1,000 steps |
| `O(n^2)` | quadratic | a loop inside a loop | about 1,000,000 steps |

```python
def check_each(crates: list[int]) -> int:
    steps = 0
    for crate in crates:          # runs once per crate: O(n)
        steps += 1
    return steps

def matching_pairs(crates: list[int]) -> int:
    steps = 0
    for i in range(len(crates)):              # n times...
        for j in range(i + 1, len(crates)):   # ...and up to n times each
            steps += 1
    return steps                              # O(n^2)
```

Double the crates and `check_each` does twice the work, but `matching_pairs` does about **four times** as much. Big-O ignores small details like `+1` or "half as many": it only describes the shape of the growth. Spotting a hidden loop inside a loop is the first skill of writing fast code.
=== task
The museum wants to know how its search tools will cope as the collection grows.

1. Write `scan_steps(items: list[str], target: str) -> int`. Loop over `items`, counting every item you check. Return the count as soon as you find `target`. If it's never found, return the number of items checked (all of them).
2. Write `pair_steps(items: list[str]) -> int`. Use **two nested loops** to compare every item with every **later** item, counting one step per comparison, and return the count.
3. The starter builds lists of rooms of different sizes. For each size, print a line like the ones below (search for `"Attic"`, which is never in the list).

Expected output:

```
10 rooms: scan 10, pairs 45
100 rooms: scan 100, pairs 4950
400 rooms: scan 400, pairs 79800
```
=== hint
In `pair_steps`, the inner loop starts one place after the outer loop: `for j in range(i + 1, len(items)):`.
=== starter
def scan_steps(items: list[str], target: str) -> int:
    # Your code here
    return 0


def pair_steps(items: list[str]) -> int:
    # Your code here
    return 0


for size in [10, 100, 400]:
    rooms = [f"Room {n}" for n in range(1, size + 1)]
    # Print the line for this size

=== solution
def scan_steps(items: list[str], target: str) -> int:
    steps = 0
    for item in items:
        steps += 1
        if item == target:
            return steps
    return steps


def pair_steps(items: list[str]) -> int:
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
    return steps


for size in [10, 100, 400]:
    rooms = [f"Room {n}" for n in range(1, size + 1)]
    print(f"{size} rooms: scan {scan_steps(rooms, 'Attic')}, pairs {pair_steps(rooms)}")
=== tests
expr | scan_steps() stops as soon as it finds the target | scan_steps(["Hall", "Vault", "Lobby", "Roof"], "Vault") == 2 and scan_steps(["Hall"], "Hall") == 1
expr | scan_steps() counts every item when the target is missing | scan_steps(["A", "B", "C"], "Z") == 3 and scan_steps([], "Z") == 0
expr | pair_steps() counts one step per pair | pair_steps(["a", "b", "c", "d", "e"]) == 10 and pair_steps(["solo"]) == 0
code | pair_steps() uses nested loops | /for\s[^\n]*:\s*\n\s+for\s/
output | Prints the step table | 10 rooms: scan 10, pairs 45\n100 rooms: scan 100, pairs 4950\n400 rooms: scan 400, pairs 79800
=== quiz
? A function loops once over a list of `n` items and does a fixed amount of work per item. What is its Big-O?
- `O(1)`
+ `O(n)`
- `O(n^2)`
> One pass over the list means the steps grow in step with `n`: linear time.

? What does this print?
```python
steps = 0
for a in range(4):
    for b in range(4):
        steps += 1
print(steps)
```
- `8`
+ `16`
- `4`
> The inner loop runs 4 times for each of the 4 outer passes: 4 × 4 = 16. That's the `O(n^2)` shape.

? An `O(n^2)` function takes 1 second on 1,000 items. Roughly how long will it take on 2,000 items?
- 2 seconds
+ 4 seconds
- 1 second
> Quadratic work grows with the square of the size: twice the items means about 2 × 2 = 4 times the steps.
