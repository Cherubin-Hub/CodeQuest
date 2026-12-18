---
title: Recap: Pocket Calculator
kind: mastery
---
=== theory
Time to put decision making to work! You now know how to:

- branch with `if` / `elif` / `else` (colon + indentation),
- nest one check inside another,
- compare a value against exact options with `match` / `case`, `|` and `case _:`.

A calculator is a perfect fit: the operator decides which math to run, and dividing needs one extra safety check.
=== task
You are given two numbers `a` and `b` and an operator string `op` (`"+"`, `"-"`, `"*"` or `"/"`).

1. Work out the answer with `match` or `if`/`elif` and store it in a variable called `result`.
2. Print it as `a op b = result`, for example `18 / 4 = 4.5`.
3. If `op` is `"/"` and `b` is `0`, print `Cannot divide by zero!` instead.
4. For any other operator, print `Unknown operator!`

With the given values the expected output is:

```
18 / 4 = 4.5
```

Your code should still work if the values change (for example `b = 0` or `op = "*"`).
=== hint
Give each operator its own `case` (or `elif`), plus a catch-all. Inside the `"/"` branch, nest a check for `b` being `0` before you divide. Every answer line has the same shape: `f"{a} {op} {b} = ___"`.
=== starter
a = 18
b = 4
op = "/"

# Your code here
=== solution
a = 18
b = 4
op = "/"

match op:
    case "+":
        result = a + b
        print(f"{a} {op} {b} = {result}")
    case "-":
        result = a - b
        print(f"{a} {op} {b} = {result}")
    case "*":
        result = a * b
        print(f"{a} {op} {b} = {result}")
    case "/":
        if b == 0:
            print("Cannot divide by zero!")
        else:
            result = a / b
            print(f"{a} {op} {b} = {result}")
    case _:
        print("Unknown operator!")
=== tests
code | Chooses the math with match or if | /\bmatch\b|\bif\b/
code | Checks for division by zero | /\bb\s*[!=]=\s*0\b|\b0\s*[!=]=\s*b\b/
code | Handles unknown operators | /Unknown operator!/
nocode | Calculates the answer instead of typing it | /4\.5/
expr | result is 4.5 | result == 4.5
output | Prints the calculation | 18 / 4 = 4.5
