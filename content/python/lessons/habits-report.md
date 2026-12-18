---
title: Step 5: The Daily Report
kind: theory_practice
xp: 15
---
=== theory
Last step: a report that's easy to read at a glance. Numbered lists usually start at 1, and `enumerate()` can do that for you with `start=1`:

```python
YES = "✓"
NO = "✗"
tasks = ["Pack bag", "Charge phone"]
packed = ["Charge phone"]

for number, task in enumerate(tasks, start=1):
    if task in packed:
        mark = YES
    else:
        mark = NO
    print(f"{number}. {mark} {task}")
# 1. ✗ Pack bag
# 2. ✓ Charge phone
```

Without `start=1` the numbers would begin at 0. Most keyboards can't type `✓` and `✗`, so the starter stores them in two constants for you, `DONE` and `NOT_DONE`. Picking the mark with `if`/`else` and an `in` check reuses everything you've built: one list for all habits, one for the finished ones. Finish with a summary line using `len()`.
=== task
Below the `# Step 5` comment, write `print_report()` that:

1. Loops over `habits` with `enumerate(habits, start=1)` and prints each one as `number. mark habit`, where the mark is `DONE` (`✓`) if the habit is in `done_today` and `NOT_DONE` (`✗`) otherwise. Use the two constants from the starter instead of typing the symbols.
2. Then prints `Done: X of Y` (X = habits done today, Y = total habits).

Call `print_report()` once at the end. Full expected output:

```
Tracking 3 habits
True
False
Tracking 4 habits
False
Done today: ['Drink water', 'Stretch']
Week total: 19
Best day: Day 3
1. ✓ Drink water
2. ✗ Read 10 pages
3. ✓ Stretch
4. ✗ Walk the dog
Done: 2 of 4
```
=== hint
Loop with `enumerate(habits, start=1)` so you get a number and a habit each time. Inside, set `mark` to `DONE` or `NOT_DONE` with an `in done_today` check, then print the line. After the loop (not inside it), X is how many items `done_today` holds.
=== starter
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

done_today = []


def check_off(name):
    if name not in habits:
        return False
    if name not in done_today:
        done_today.append(name)
    return True


check_off("Drink water")
check_off("Stretch")
print(check_off("Juggle"))
print(f"Done today: {done_today}")

week = [3, 2, 4, 1, 3, 4, 2]


def total_checks(counts):
    return sum(counts)


def best_day(counts):
    best = max(counts)
    for i in range(len(counts)):
        if counts[i] == best:
            return i + 1


print(f"Week total: {total_checks(week)}")
print(f"Best day: Day {best_day(week)}")

# Step 5: write print_report() and call it
# The two marks for the report, ready to use (most keyboards can't type them)
DONE = "✓"
NOT_DONE = "✗"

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

done_today = []


def check_off(name):
    if name not in habits:
        return False
    if name not in done_today:
        done_today.append(name)
    return True


check_off("Drink water")
check_off("Stretch")
print(check_off("Juggle"))
print(f"Done today: {done_today}")

week = [3, 2, 4, 1, 3, 4, 2]


def total_checks(counts):
    return sum(counts)


def best_day(counts):
    best = max(counts)
    for i in range(len(counts)):
        if counts[i] == best:
            return i + 1


print(f"Week total: {total_checks(week)}")
print(f"Best day: Day {best_day(week)}")

# The two marks for the report, ready to use (most keyboards can't type them)
DONE = "✓"
NOT_DONE = "✗"


def print_report():
    for number, habit in enumerate(habits, start=1):
        if habit in done_today:
            mark = DONE
        else:
            mark = NOT_DONE
        print(f"{number}. {mark} {habit}")
    print(f"Done: {len(done_today)} of {count_habits()}")


print_report()
=== tests
output | Prints the full report | Tracking 3 habits\nTrue\nFalse\nTracking 4 habits\nFalse\nDone today: ['Drink water', 'Stretch']\nWeek total: 19\nBest day: Day 3\n1. ✓ Drink water\n2. ✗ Read 10 pages\n3. ✓ Stretch\n4. ✗ Walk the dog\nDone: 2 of 4
includes | Shows the summary line | Done: 2 of 4
code | Defines print_report() | /def\s+print_report\s*\(\s*\)/
code | Uses enumerate with start=1 | /enumerate\s*\([^)]*start\s*=\s*1/
code | Uses the DONE and NOT_DONE constants | /^(?=(?:[\s\S]*?\bDONE\b){2})(?=(?:[\s\S]*?\bNOT_DONE\b){2})/
