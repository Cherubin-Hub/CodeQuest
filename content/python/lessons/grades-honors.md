---
title: Step 4: Honor Roll
kind: theory_practice
xp: 15
---
=== theory
Time for the finishing touch: celebrating top students! An `if` **without** an `else` is perfect when something extra should happen only sometimes:

```python
def finish_level(player, stars):
    print(f"{player} finished with {stars} stars")
    if stars == 3:
        print(f"{player} unlocked a secret level!")

finish_level("Nova", 2)
finish_level("Kip", 3)
```

Output:

```
Nova finished with 2 stars
Kip finished with 3 stars
Kip unlocked a secret level!
```

When the condition is false, Python simply skips the block and carries on.
=== task
Update `report` at the `# Step 4` comment: after printing the report line, if the average is **90 or more**, also print:

```
<name> made the honor roll!
```

Then add a third call at the bottom: `report("Ava", 72, 65, 70)`. The full output should be:

```
Mia: average 86.3, grade B
Leo: average 94.7, grade A
Leo made the honor roll!
Ava: average 69.0, grade D
```
=== hint
Inside `report`, below the first `print`, add an `if` that compares `avg` with `90` using `>=`. Indent the honor roll `print` under it, and add the Ava call at the very bottom.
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
def report(name, a, b, c):
    avg = average(a, b, c)
    grade = letter_grade(avg)
    print(f"{name}: average {avg}, grade {grade}")
    # Step 4: print an honor roll message for averages of 90 or more


report("Mia", 88, 92, 79)
report("Leo", 95, 91, 98)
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
    # Step 4: print an honor roll message for averages of 90 or more
    if avg >= 90:
        print(f"{name} made the honor roll!")


report("Mia", 88, 92, 79)
report("Leo", 95, 91, 98)
report("Ava", 72, 65, 70)
=== tests
code | Checks for an average of 90 or more | /\bavg\s*>=\s*90\b|\b90\s*<=\s*avg\b/
includes | Leo makes the honor roll | Leo made the honor roll!
code | Calls report for Ava | /report\s*\(\s*["']Ava["']\s*,\s*72\s*,\s*65\s*,\s*70\s*\)/
output | Prints the full grade report | Mia: average 86.3, grade B\nLeo: average 94.7, grade A\nLeo made the honor roll!\nAva: average 69.0, grade D
