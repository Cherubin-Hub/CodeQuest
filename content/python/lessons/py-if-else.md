---
title: if and else
kind: theory_practice
---
=== theory
Programs get interesting when they can make choices. An `if` statement runs a block of code only when its condition is `True`. Add `else` for what should happen otherwise:

```python
coins = 120
if coins >= 100:
    print("You can buy the shield!")
else:
    print("Keep collecting coins.")
```

Two details matter a lot in Python:

- The `if` and `else` lines end with a colon `:`.
- The code that belongs to each branch is **indented** (4 spaces is the standard). Indentation is not decoration in Python: it is how Python knows which lines are inside the branch.

```python
if coins >= 100:
    print("Inside the if")
print("Always runs")  # back at the left edge = outside the if
```

Forgetting the indent (or mixing up the levels) gives an `IndentationError`.
=== task
The variable `energy` is `35`. Write an `if`/`else`:

- if `energy` is `50` or more, print `Ready for battle!`
- otherwise, print `Time to rest and recharge.`

Expected output:

```
Time to rest and recharge.
```
=== hint
Compare `energy` with `50` using `>=`. End the `if` and `else` lines with a colon, and indent each `print()` under its branch.
=== starter
energy = 35

# Your code here
=== solution
energy = 35

if energy >= 50:
    print("Ready for battle!")
else:
    print("Time to rest and recharge.")
=== tests
code | Uses an if statement | /\bif\b[^\n]*:/
code | Uses an else branch | /\belse\s*:/
code | Indents the branch code | /:\s*\n[ \t]+print/
output | Prints the rest message | Time to rest and recharge.
=== quiz
? What does this print?
```python
gold = 80
if gold >= 100:
    print("Buy the sword")
else:
    print("Save up")
```
- `Buy the sword`
+ `Save up`
- `Buy the sword` and then `Save up`
> 80 is not 100 or more, so the condition is `False`. Only the `else` branch runs.

? How does Python know which lines belong inside the `if`?
- There is a blank line after them
+ They are indented under the `if` line
- They are wrapped in brackets
- Every line after the `if` belongs to it until the program ends
> Indented lines belong to the branch. A line back at the left edge is outside it.

? Which `if` line is written correctly?
- `if coins >= 100`
+ `if coins >= 100:`
- `if coins = 100:`
- `if coins => 100:`
> The line needs a real comparison (`>=`, `==` and so on) and must end with a colon. A single `=` stores a value, it doesn't compare.
