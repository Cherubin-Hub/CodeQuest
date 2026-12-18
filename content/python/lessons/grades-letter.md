---
title: Step 1: Letter Grades
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **Grade Report** for a coding class! Over four steps you'll turn three test scores per student into a tidy report line.

First, every report needs a letter grade. An `if`/`elif` chain inside a function is perfect for this. Python checks each condition from top to bottom and stops at the first one that is `True`, so the order matters:

```python
def rank(xp):
    if xp >= 1000:
        return "Legend"
    elif xp >= 500:
        return "Hero"
    else:
        return "Rookie"

print(rank(650))  # Hero
```

Because `650 >= 1000` is false, Python moves on, finds `650 >= 500` is true, and returns right away.
=== task
Write a function `letter_grade(score)` that returns:

| Score | Letter |
|---|---|
| 90 or more | `"A"` |
| 80 up to (not including) 90 | `"B"` |
| 70 up to 80 | `"C"` |
| 60 up to 70 | `"D"` |
| below 60 | `"F"` |

The starter already prints `letter_grade(85)`, so the output should be:

```
B
```
=== hint
Check the highest grade first: `if score >= ___:` returns `"A"`. Then use `elif` for B, C and D, and `else` for `"F"`. Each branch needs its own `return`.
=== starter
# Grade Report - Step 1: turn a score into a letter
def letter_grade(score):
    pass  # placeholder: replace this with your code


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


print(letter_grade(85))
=== tests
code | Uses elif | /\belif\b/
expr | A and B grades are correct | letter_grade(97) == "A" and letter_grade(90) == "A" and letter_grade(89.9) == "B" and letter_grade(80) == "B"
expr | C, D and F grades are correct | letter_grade(75) == "C" and letter_grade(60) == "D" and letter_grade(59.5) == "F" and letter_grade(0) == "F"
output | Prints B | B
