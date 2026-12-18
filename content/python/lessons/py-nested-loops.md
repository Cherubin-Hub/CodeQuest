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
The outer loop walks through the rows and the inner loop through the columns, both from 1 to 4. Inside the inner loop, print the product with `end=" "`. After the inner loop (one indent less), an empty `print()` ends the row.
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
=== quiz
? How many lines does this print?
```python
for a in range(2):
    for b in range(3):
        print(a, b)
```
- 2
- 3
- 5
+ 6
> The inner loop runs all 3 rounds for each of the 2 outer rounds: 2 × 3 = 6 prints.

? What does this print?
```python
for row in range(2):
    for col in range(3):
        print("*", end="")
    print()
```
+ Two lines, each `***`
- One line: `******`
- Three lines, each `**`
> Each outer round prints 3 stars on one line, then the empty `print()` moves to a new line.

? Why is there an empty `print()` after the inner loop in a grid?
+ To finish the current row and move to the next line
- To print a blank line between the rows
- To end the outer loop
> The inner prints use `end`, so they stay on one line. The empty `print()` adds the newline that ends the row.
