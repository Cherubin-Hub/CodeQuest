---
title: Step 2: Adding Habits
kind: theory_practice
xp: 15
---
=== theory
A good tracker lets you add new habits, but adding the same habit twice would only make a mess. The `in` operator lets a function check first and report what happened by returning a boolean:

```python
snacks = ["Apple"]

def add_snack(name):
    if name in snacks:
        return False      # already there, do nothing
    snacks.append(name)
    return True           # added!

print(add_snack("Pretzels"))  # True
print(add_snack("Apple"))     # False
```

The **early return** stops the function as soon as we know the answer, so the `append` only runs for brand-new items. Returning `True`/`False` lets the caller decide what message to show.

Remember from Lists Basics: changing a list's items inside a function (here with `.append()`) changes the original list, so everyone sees the new habit.
=== task
Below the `# Step 2` comment:

1. Write a function `add_habit(name)` that adds `name` to `habits` and returns `True`, **unless** it's already in the list, in which case it adds nothing and returns `False`.
2. Print the result of `add_habit("Walk the dog")`, then the result of `add_habit("Stretch")`.
3. Print `Tracking {count} habits` again using `count_habits()`.

Full expected output:

```
Tracking 3 habits
True
False
Tracking 4 habits
```
=== hint
Do the `in` check first and return `False` straight away if the habit is already there. Only after that check, add the name to the list and return `True`.
=== starter
# Habit Tracker
habits = ["Drink water", "Read 10 pages", "Stretch"]


def count_habits():
    return len(habits)


print(f"Tracking {count_habits()} habits")

# Step 2: write add_habit(name) and try it out

=== solution
# Habit Tracker
habits = ["Drink water", "Read 10 pages", "Stretch"]


def count_habits():
    return len(habits)


print(f"Tracking {count_habits()} habits")


def add_habit(name):
    if name in habits:
        return False
    habits.append(name)
    return True


print(add_habit("Walk the dog"))
print(add_habit("Stretch"))
print(f"Tracking {count_habits()} habits")
=== tests
output | Prints the full step 2 output | Tracking 3 habits\nTrue\nFalse\nTracking 4 habits
expr | Walk the dog was added once | habits == ["Drink water", "Read 10 pages", "Stretch", "Walk the dog"]
expr | add_habit() adds a new habit and returns True | add_habit("Yoga") == True and "Yoga" in habits
expr | add_habit() refuses duplicates and returns False | add_habit("Meditate") == True and add_habit("Meditate") == False and habits.count("Meditate") == 1
code | Checks with in | /\bin\s+habits\b/
