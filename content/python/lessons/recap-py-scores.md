---
title: Recap: High Score Filter
kind: mastery
---
=== theory
You now have three ways to loop over a list:

- `for item in items:` when you just need each value.
- `for n, item in enumerate(items, start=1):` when you also want a friendly position number.
- `for i in range(len(items)):` when you need the index to change items.

Mix them with accumulators and functions, and you can analyse any list of data!
=== task
Write two functions:

- `count_above(numbers, limit)` returns **how many** items of `numbers` are strictly greater than `limit`.
- `total_above(numbers, limit)` returns the **sum** of the items of `numbers` that are strictly greater than `limit` (use an accumulator, not `sum()`).

Then, at the comment, use `enumerate(scores, start=1)` to print `Round <n>: <score>` for each score above `target`. The starter's last line prints the summary. Full expected output:

```
Round 2: 95
Round 3: 88
Round 5: 99
3 scores above 85, total 282
```
=== hint
In each function, start an accumulator at `0`, loop over `numbers` and compare each item with `limit` using `>` (not `>=`). Add `1` for the count, or add the item itself for the total. For the rounds, loop with `enumerate()` and use the same kind of check against `target`.
=== starter
def count_above(numbers, limit):
    pass  # placeholder: replace this with your code


def total_above(numbers, limit):
    pass


scores = [72, 95, 88, 40, 99]
target = 85

# Print each round above the target here

print(f"{count_above(scores, target)} scores above {target}, total {total_above(scores, target)}")
=== solution
def count_above(numbers, limit):
    count = 0
    for number in numbers:
        if number > limit:
            count += 1
    return count


def total_above(numbers, limit):
    total = 0
    for number in numbers:
        if number > limit:
            total += number
    return total


scores = [72, 95, 88, 40, 99]
target = 85

# Print each round above the target here
for round_number, score in enumerate(scores, start=1):
    if score > target:
        print(f"Round {round_number}: {score}")

print(f"{count_above(scores, target)} scores above {target}, total {total_above(scores, target)}")
=== tests
expr | count_above() works on new lists | count_above([10, 20, 30], 15) == 2 and count_above([], 5) == 0 and count_above([50, 50], 50) == 0
expr | total_above() works on new lists | total_above([10, 20, 30], 15) == 50 and total_above([5, 6], 10) == 0 and total_above([7, 8, 9], 7) == 17
code | Uses enumerate() | /enumerate\s*\(/
nocode | Doesn't use sum() | /\bsum\s*\(/
output | Prints the rounds and the summary | Round 2: 95\nRound 3: 88\nRound 5: 99\n3 scores above 85, total 282
