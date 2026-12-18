---
title: Step 4: Week Total and Best Day
kind: theory_practice
xp: 15
---
=== theory
One day is nice, but looking back over a whole week shows how you're really doing. Let's store how many habits you completed on each day of the week in a list of numbers, one per day:

```python
laps = [5, 8, 6, 8]  # laps swum on days 1 to 4

print(sum(laps))         # 27 laps in total
most_laps = max(laps)    # 8
for i in range(len(laps)):
    if laps[i] == most_laps:
        print(f"First best day: Day {i + 1}")  # Day 2
        break
```

`sum()` and `max()` do the heavy lifting. To find *which* day was best, loop over the indexes with `range(len(...))` and stop at the first match. Indexes start at 0, so add 1 to get a friendly day number. Inside a function you can `return` instead of `break`.
=== task
Below the `# Step 4` comment:

1. Create `week = [3, 2, 4, 1, 3, 4, 2]` (habits done on days 1 to 7).
2. Write `total_checks(counts)` that returns the sum of the list it receives.
3. Write `best_day(counts)` that returns the **day number** (index + 1) of the highest count. If there's a tie, return the earliest day.
4. Print `Week total: ...` and `Best day: Day ...` for `week`.

Full expected output:

```
Tracking 3 habits
True
False
Tracking 4 habits
False
Done today: ['Drink water', 'Stretch']
Week total: 19
Best day: Day 3
```
=== hint
In `best_day`, find the highest count with `max()` first. Then loop over the indexes with `range(len(counts))` and return the day number as soon as an item matches it. Returning inside the loop is what makes a tie pick the earliest day.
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

# Step 4: create week, total_checks(counts) and best_day(counts)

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
=== tests
output | Prints the full step 4 output | Tracking 3 habits\nTrue\nFalse\nTracking 4 habits\nFalse\nDone today: ['Drink water', 'Stretch']\nWeek total: 19\nBest day: Day 3
expr | total_checks() adds up any list | total_checks([1, 2, 3]) == 6 and total_checks([0, 0]) == 0
expr | best_day() returns the day number | best_day([1, 5, 2]) == 2 and best_day([2, 1, 9]) == 3
expr | best_day() picks the earliest day on a tie | best_day([4, 4, 1]) == 1 and best_day([0, 7, 3, 7]) == 2
