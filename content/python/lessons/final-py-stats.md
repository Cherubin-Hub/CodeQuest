---
title: Final: Stats Without Shortcuts
kind: mastery
xp: 40
gems: 10
---
=== theory
`min()` and `max()` are handy, but could you rebuild them yourself? Real programmers often need to scan a list by hand, for example to track several things in a single pass.

The trick: start by assuming the **first** item is both the smallest and the largest, then walk through the rest and update whenever you find something better. Starting at `0` instead would break for lists full of negative numbers!
=== task
Write a function `stats(numbers)` that returns a string in exactly this format:

```
Min: <smallest>, Max: <largest>, Avg: <average with 1 decimal>
```

Rules:
- Find the smallest and largest values with a loop. **Do not use `min()` or `max()`.**
- You may use `sum()` and `len()` for the average.
- Assume the list has at least one number.

Then print `stats(lap_times)`. Expected output:

```
Min: 4, Max: 19, Avg: 11.4
```
=== hint
Start both `low` and `high` at the list's first item, `numbers[0]`. In the loop, compare each number with both of them and replace whichever one it beats. Show the average with `:.1f` inside the f-string.
=== starter
lap_times = [12, 7, 19, 4, 15]


def stats(numbers):
    pass  # placeholder: replace this with your code


print(stats(lap_times))
=== solution
lap_times = [12, 7, 19, 4, 15]


def stats(numbers):
    low = numbers[0]
    high = numbers[0]
    for n in numbers:
        if n < low:
            low = n
        if n > high:
            high = n
    avg = sum(numbers) / len(numbers)
    return f"Min: {low}, Max: {high}, Avg: {avg:.1f}"


print(stats(lap_times))
=== tests
output | Prints the lap time stats | Min: 4, Max: 19, Avg: 11.4
expr | Works with a single number | stats([5]) == "Min: 5, Max: 5, Avg: 5.0"
expr | Works with negative numbers | stats([-3, 10, 2]) == "Min: -3, Max: 10, Avg: 3.0" and stats([-8, -2, -5]) == "Min: -8, Max: -2, Avg: -5.0"
nocode | Does not use min() or max() | /\b(min|max)\s*\(/
code | Uses a loop | /\bfor\b/
