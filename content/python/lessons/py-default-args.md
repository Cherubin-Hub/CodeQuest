---
title: Default Arguments
kind: theory_practice
---
=== theory
A parameter can have a **default value**, used whenever the caller leaves that argument out:

```python
def brew(drink, cups=1):
    return f"{cups} x {drink}"

print(brew("latte"))       # 1 x latte
print(brew("mocha", 3))    # 3 x mocha
```

Write the default with `=` in the `def` line. If an argument is given, it replaces the default.

One rule: parameters **with** defaults must come **after** the ones without. `def brew(cups=1, drink):` is a syntax error.

Defaults make functions friendlier: the common case stays short, while special cases are still possible.
=== task
Write `heal(hp, potion=20)` that returns `hp + potion`, but never more than `100` (the max health). If the total is above 100, return `100`.

Then print the results of these calls, one per line:

```python
heal(50)
heal(50, 35)
heal(90)
```

Expected output:

```
70
85
100
```
=== hint
Compute `total = hp + potion`, then `if total > 100: return 100`, otherwise `return total`.
=== starter
def heal(hp, potion):
    pass


# Your code here

=== solution
def heal(hp, potion=20):
    total = hp + potion
    if total > 100:
        return 100
    return total


print(heal(50))
print(heal(50, 35))
print(heal(90))
=== tests
code | Gives potion a default of 20 | /potion\s*=\s*20/
expr | heal(50) uses the default | heal(50) == 70 and heal(10) == 30
expr | heal(50, 35) uses the given value | heal(50, 35) == 85 and heal(0, 5) == 5
expr | Caps at 100 | heal(90) == 100 and heal(70, 60) == 100
output | Prints the three results | 70\n85\n100
