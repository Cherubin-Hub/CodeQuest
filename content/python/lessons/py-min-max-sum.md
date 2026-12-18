---
title: min(), max() and sum()
kind: theory_practice
---
=== theory
Three built-in helpers crunch a list of numbers in one call:

```python
steps = [4200, 8100, 6500, 3900]
print(min(steps))  # 3900  (smallest)
print(max(steps))  # 8100  (largest)
print(sum(steps))  # 22700 (everything added up)
```

There is no `average()` built in, but you already have the pieces: the total divided by how many items there are.

```python
average = sum(steps) / len(steps)
print(average)  # 5675.0
```

`/` always gives a float, so the average may have lots of decimals. Tidy it with `round(average, 1)` or an f-string like `f"{average:.1f}"`.

`min()` and `max()` also work on strings (alphabetical order), but `sum()` only works on numbers. Just like with sorting, capital letters count as "smaller" than lowercase ones, so `min(["kiwi", "Plum"])` is `"Plum"`.
=== task
`coffee_cups` holds how many cups you drank each day this week. Create:

- `lowest` with `min()`
- `highest` with `max()`
- `total` with `sum()`
- `average`: `total` divided by the number of days (do not round the variable itself)

Then print exactly (show the average rounded to 1 decimal):

```
Lowest: 1
Highest: 5
Total: 20
Average: 2.9
```
=== hint
The average is the total divided by the number of days, and `len()` gives you that number. Keep `average` unrounded, and do the rounding only when you print it, with `:.1f` inside the f-string.
=== starter
coffee_cups = [2, 3, 1, 4, 2, 5, 3]

# Your code here
=== solution
coffee_cups = [2, 3, 1, 4, 2, 5, 3]

lowest = min(coffee_cups)
highest = max(coffee_cups)
total = sum(coffee_cups)
average = total / len(coffee_cups)

print(f"Lowest: {lowest}")
print(f"Highest: {highest}")
print(f"Total: {total}")
print(f"Average: {average:.1f}")
=== tests
output | Prints the four stats | Lowest: 1\nHighest: 5\nTotal: 20\nAverage: 2.9
code | Uses min(), max() and sum() | /^(?=[\s\S]*\bmin\s*\()(?=[\s\S]*\bmax\s*\()(?=[\s\S]*\bsum\s*\()/
expr | lowest, highest and total are right | lowest == 1 and highest == 5 and total == 20
expr | average is the total divided by the number of days (not rounded) | abs(average - 20 / 7) < 1e-9
=== quiz
? What does this print?
```python
tips = [3, 7, 5]
print(sum(tips) / len(tips))
```
- `5`
+ `5.0`
- `15`
- `3`
> `sum(tips)` is 15 and `len(tips)` is 3. `/` always gives a float, so the answer is `5.0`.

? What does `max(["fig", "apple", "date"])` give?
+ `"fig"`
- `"apple"`
- `"date"`
> For strings, `max()` picks the one that comes last in alphabetical order, not the longest one.

? Which of these lines causes an error?
- `min([4, 9, 2])`
- `max(["cat", "dog"])`
+ `sum(["cat", "dog"])`
> `sum()` can only add up numbers. `min()` and `max()` work with strings too.
