---
title: Step 1: Your Habit List
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **Habit Tracker**! Over five steps you'll build a little app that stores daily habits, checks them off, finds your best day of the week and prints a tidy report, all with plain lists and functions.

Every tracker starts with something to track. A list of strings is perfect:

```python
chores = ["Feed the cat", "Water plants"]

def count_chores():
    return len(chores)

print(count_chores())  # 2
```

The function reads the global list, so if the list grows later, the function automatically reports the new size. Wrapping even tiny jobs in functions keeps the rest of the project easy to read.
=== task
1. Create a list `habits` with exactly these three habits, in order: `"Drink water"`, `"Read 10 pages"`, `"Stretch"`.
2. Write a function `count_habits()` that **returns** how many habits are in the list (use `len()`).
3. Print the message using the function:

```
Tracking 3 habits
```
=== hint
Inside the function, return the length of the list with `len()`. To put the function's answer in the message, call it inside the f-string's braces: `f"Tracking {___} habits"`.
=== starter
# Habit Tracker
# Step 1: create the habits list and count_habits()

=== solution
# Habit Tracker
habits = ["Drink water", "Read 10 pages", "Stretch"]


def count_habits():
    return len(habits)


print(f"Tracking {count_habits()} habits")
=== tests
output | Prints Tracking 3 habits | Tracking 3 habits
expr | habits holds the three habits | habits == ["Drink water", "Read 10 pages", "Stretch"]
expr | count_habits() returns 3 | count_habits() == 3
expr | count_habits() follows the list as it grows | habits.append("Test habit") or count_habits() == 4
code | Uses len() | /\blen\s*\(/
