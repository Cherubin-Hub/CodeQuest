## Store data in lists
```python
habits = ["Drink water", "Stretch"]
done_today = []          # names finished today
week = [3, 2, 4, 1]      # one count per day
```

## Add without duplicates
```python
def add_habit(name):
    if name in habits:
        return False     # early return
    habits.append(name)  # changes the original list
    return True
```

## Guard checks
```python
def check_off(name):
    if name not in habits:
        return False
    if name not in done_today:
        done_today.append(name)
    return True
```

## Find the position of the best value
```python
best = max(week)
for i in range(len(week)):
    if week[i] == best:
        print(f"Day {i + 1}")  # +1 for a human day number
        break
```

## Numbered report
```python
DONE = "✓"       # constants for symbols that are hard to type
NOT_DONE = "✗"

for number, habit in enumerate(habits, start=1):
    if habit in done_today:
        mark = DONE
    else:
        mark = NOT_DONE
    print(f"{number}. {mark} {habit}")
print(f"Done: {len(done_today)} of {len(habits)}")
```
