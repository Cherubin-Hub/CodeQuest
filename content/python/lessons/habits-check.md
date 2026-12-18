---
title: Step 3: Checking Off Habits
kind: theory_practice
xp: 15
---
=== theory
Now for the satisfying part: ticking habits off! We'll keep a second list, `done_today`, that holds the names of habits finished today. It starts empty and grows as you check things off.

```python
quests = ["Find the key", "Open the gate"]
finished = []

def complete(name):
    if name not in quests:
        return False          # unknown quest
    if name not in finished:
        finished.append(name) # don't record it twice
    return True

complete("Find the key")
print(complete("Slay a dragon"))  # False
print(finished)                   # ['Find the key']
```

Two guard checks keep the data clean: one rejects names that aren't real habits, the other stops the same habit being counted twice. And as in step 2, appending inside the function changes the real `done_today` list.
=== task
Below the `# Step 3` comment:

1. Create an empty list `done_today`.
2. Write `check_off(name)`: if `name` is not in `habits`, return `False`. Otherwise add it to `done_today` (only if it isn't there yet) and return `True`.
3. Check off `"Drink water"` and `"Stretch"` (no need to print those results).
4. Print the result of `check_off("Juggle")`, then print `Done today: ` followed by the list.

Full expected output:

```
Tracking 3 habits
True
False
Tracking 4 habits
False
Done today: ['Drink water', 'Stretch']
```
=== hint
Two guard checks, in this order: first `if name not in ___:` returns `False` for unknown habits; then append only if the name isn't in `done_today` yet. Return `True` at the very end.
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

# Step 3: create done_today and write check_off(name)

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
=== tests
output | Prints the full step 3 output | Tracking 3 habits\nTrue\nFalse\nTracking 4 habits\nFalse\nDone today: ['Drink water', 'Stretch']
expr | check_off() marks a real habit as done | check_off("Read 10 pages") == True and "Read 10 pages" in done_today
expr | check_off() returns False for unknown habits | check_off("Fly to the moon") == False and "Fly to the moon" not in done_today
expr | Checking off twice doesn't duplicate | check_off("Walk the dog") and check_off("Walk the dog") and done_today.count("Walk the dog") == 1
