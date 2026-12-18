---
title: Step 2: The Average
kind: theory_practice
xp: 15
---
=== theory
Each student has three scores, so the report needs their **average**: add the scores and divide by how many there are.

Dividing with `/` always gives a float, which can have a long tail of decimals. `round(value, 1)` keeps just one decimal place:

```python
def mean_speed(lap1, lap2, lap3):
    return round((lap1 + lap2 + lap3) / 3, 1)

print(mean_speed(41, 39, 40))  # 40.0
print(mean_speed(10, 11, 11))  # 10.7
```

Watch the parentheses: `lap1 + lap2 + lap3 / 3` would divide only `lap3`! Wrap the sum in its own brackets first.
=== task
Below the `# Step 2` comment, write a function `average(a, b, c)` that **returns** the average of the three scores, rounded to 1 decimal place.

Then add `print(average(88, 92, 79))` at the very end. The full output should be:

```
B
86.3
```
=== hint
Add the three scores inside their own parentheses, divide by `3`, then wrap it all in `round(___, 1)` and `return` the result.
=== starter
# Grade Report - Step 1: turn a score into a letter
def letter_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    else:
        return "F"


# Step 2: write average(a, b, c) here


print(letter_grade(85))
=== solution
# Grade Report - Step 1: turn a score into a letter
def letter_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    else:
        return "F"


# Step 2: write average(a, b, c) here
def average(a, b, c):
    return round((a + b + c) / 3, 1)


print(letter_grade(85))
print(average(88, 92, 79))
=== tests
code | Uses round() | /round\s*\(/
expr | average() returns a float | isinstance(average(90, 85, 80), float) and average(90, 85, 80) == 85.0
expr | average() rounds to 1 decimal | average(70, 75, 81) == 75.3 and average(100, 100, 99) == 99.7
output | Prints the letter and the average | B\n86.3
