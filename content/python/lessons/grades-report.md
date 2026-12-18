---
title: Step 3: The Report Line
kind: theory_practice
xp: 15
---
=== theory
Now let's put the pieces together. A function can call **other functions** you've already written, which keeps each job small and easy to test:

```python
def double(n):
    return n * 2

def show_bonus(player, coins):
    bonus = double(coins)
    print(f"{player} earned {bonus} bonus coins")

show_bonus("Pip", 15)  # Pip earned 30 bonus coins
```

`show_bonus` doesn't return anything. Its job is just to **print** a line. That's exactly the kind of function a report needs.
=== task
Below the `# Step 3` comment, write a function `report(name, a, b, c)` that:

1. Calculates the average with `average(a, b, c)`.
2. Gets the letter by passing that average to `letter_grade(...)`.
3. Prints a line like `Mia: average 86.3, grade B`.

Then **replace** the two test `print(...)` lines at the bottom with:

```python
report("Mia", 88, 92, 79)
report("Leo", 95, 91, 98)
```

The full output should be:

```
Mia: average 86.3, grade B
Leo: average 94.7, grade A
```
=== hint
Inside `report`, store the result of `average(a, b, c)` in a variable first, then pass that variable to `letter_grade()`. Print with an f-string shaped like `f"{name}: average {___}, grade {___}"`.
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
def average(a, b, c):
    return round((a + b + c) / 3, 1)


# Step 3: write report(name, a, b, c) here


print(letter_grade(85))
print(average(88, 92, 79))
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


# Step 3: write report(name, a, b, c) here
def report(name, a, b, c):
    avg = average(a, b, c)
    grade = letter_grade(avg)
    print(f"{name}: average {avg}, grade {grade}")


report("Mia", 88, 92, 79)
report("Leo", 95, 91, 98)
=== tests
code | Defines report(name, a, b, c) | /def\s+report\s*\(\s*name\s*,\s*a\s*,\s*b\s*,\s*c\s*\)/
code | report() reuses average() and letter_grade() | /def\s+report[\s\S]*(average\s*\([\s\S]*letter_grade\s*\(|letter_grade\s*\(\s*average\s*\()/
expr | Earlier functions still work | average(60, 61, 62) == 61.0 and letter_grade(average(60, 61, 62)) == "D"
output | Prints both report lines | Mia: average 86.3, grade B\nLeo: average 94.7, grade A
