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

- `count_above(scores, limit)` returns **how many** scores are strictly greater than `limit`.
- `total_above(scores, limit)` returns the **sum** of the scores strictly greater than `limit` (use an accumulator, not `sum()`).

Then, at the comment, use `enumerate(scores, start=1)` to print `Round <n>: <score>` for each score above `limit`. The starter's last line prints the summary. Full expected output:

```
Round 2: 95
Round 3: 88
Round 5: 99
3 scores above 85, total 282
```
=== hint
In each function start a variable at `0`, loop with `for score in scores:` and check `if score > limit:`. Add `1` to count, or add `score` to the total.
=== starter
def count_above(scores, limit):
    pass


def total_above(scores, limit):
    pass


scores = [72, 95, 88, 40, 99]
limit = 85

# Print each round above the limit here

print(f"{count_above(scores, limit)} scores above {limit}, total {total_above(scores, limit)}")
=== solution
def count_above(scores, limit):
    count = 0
    for score in scores:
        if score > limit:
            count += 1
    return count


def total_above(scores, limit):
    total = 0
    for score in scores:
        if score > limit:
            total += score
    return total


scores = [72, 95, 88, 40, 99]
limit = 85

# Print each round above the limit here
for round_number, score in enumerate(scores, start=1):
    if score > limit:
        print(f"Round {round_number}: {score}")

print(f"{count_above(scores, limit)} scores above {limit}, total {total_above(scores, limit)}")
=== tests
expr | count_above() works on new lists | count_above([10, 20, 30], 15) == 2 and count_above([], 5) == 0 and count_above([50, 50], 50) == 0
expr | total_above() works on new lists | total_above([10, 20, 30], 15) == 50 and total_above([5, 6], 10) == 0 and total_above([7, 8, 9], 7) == 17
code | Uses enumerate() | /enumerate\s*\(/
nocode | Doesn't use sum() | /\bsum\s*\(/
output | Prints the rounds and the summary | Round 2: 95\nRound 3: 88\nRound 5: 99\n3 scores above 85, total 282
