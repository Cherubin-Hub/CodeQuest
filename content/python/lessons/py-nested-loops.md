---
title: Loops Inside Loops
kind: theory_practice
---
=== theory
You can put a loop inside another loop. The **inner** loop runs completely for **every single round** of the outer loop.

```python
for row in range(1, 3):
    for seat in range(1, 4):
        print(f"Row {row}, seat {seat}")
```

That prints 2 × 3 = 6 lines: all three seats of row 1, then all three seats of row 2.

Nested loops are great for grids, boards and tables. To build one line of a grid, print items with `end=" "` and then call an empty `print()` after the inner loop to move to the next line:

```python
for row in range(3):
    for col in range(4):
        print("#", end=" ")
    print()
```

Indentation tells Python which loop each line belongs to.
=== task
Print a 4 × 4 multiplication grid for the numbers 1 to 4. Each row shows `row * col` for `col` from 1 to 4, separated by spaces, with one row per line.

Expected output:

```
1 2 3 4
2 4 6 8
3 6 9 12
4 8 12 16
```
=== hint
Outer loop `for row in range(1, 5)`, inner loop `for col in range(1, 5)` printing `row * col` with `end=" "`, then `print()` after the inner loop.
=== starter
# Build the 4 x 4 multiplication grid
# Your code here

=== solution
for row in range(1, 5):
    for col in range(1, 5):
        print(row * col, end=" ")
    print()
=== tests
code | Uses two for loops | /for[\s\S]*for/
code | Multiplies row by col | /\*/
output | Prints the grid | 1 2 3 4\n2 4 6 8\n3 6 9 12\n4 8 12 16
