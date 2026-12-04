---
title: Counting with for and range()
kind: theory_practice
---
=== theory
A `for` loop repeats an indented block once for every value it is given. `range()` hands out whole numbers:

| Call | Numbers produced |
|---|---|
| `range(4)` | 0, 1, 2, 3 |
| `range(2, 6)` | 2, 3, 4, 5 |
| `range(10, 0, -3)` | 10, 7, 4, 1 |

With one argument it starts at 0. With two you choose the start. The third argument is the step, and it can be negative to count down. The stop value itself is **never** included.

```python
for lap in range(1, 4):
    print(f"Lap {lap} complete!")
```

The variable (`lap`) takes each value in turn, and everything indented under the `for` line runs once per value.
=== task
A rocket launch needs a countdown. Use a `for` loop with `range()` (three arguments) to print the even numbers from `10` down to `2`, one per line, then print `Liftoff!`.

Expected output:

```
10
8
6
4
2
Liftoff!
```
=== hint
`range(10, 0, -2)` counts down by 2 and stops before 0. Print `Liftoff!` after the loop, not indented.
=== starter
# Count down from 10 to 2 in steps of 2, then print Liftoff!
# Your code here

=== solution
for n in range(10, 0, -2):
    print(n)
print("Liftoff!")
=== tests
code | Uses a for loop | /\bfor\s+\w+\s+in\s+range\s*\(/
code | Uses range() with three arguments | /range\s*\([^,)]+,[^,)]+,[^,)]+\)/
output | Prints the countdown and Liftoff! | 10\n8\n6\n4\n2\nLiftoff!
