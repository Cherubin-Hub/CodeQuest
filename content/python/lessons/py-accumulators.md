---
title: Running Totals and Counters
kind: theory_practice
---
=== theory
An **accumulator** is a variable that collects a result while a loop runs. Create it *before* the loop, update it *inside*, and use it *after*.

```python
total_xp = 0
for quest in range(1, 4):
    total_xp += quest * 10
print(total_xp)   # 10 + 20 + 30 = 60
```

A **counter** is an accumulator that adds 1 whenever something happens:

```python
lucky = 0
for n in range(1, 31):
    if n % 7 == 0:
        lucky += 1
print(lucky)      # 4 (7, 14, 21, 28)
```

Common starting values: `0` for sums and counts, `1` for products.
=== task
A coffee shop sells cups priced from `1` to `12` coins (one cup of each price). Loop over `range(1, 13)` and:

- add every price to `total`
- count how many prices are **odd** in `odd_count`

Then print:

```
Total: 78
Odd prices: 6
```
=== hint
Start both at 0 before the loop. Inside: `total += price`, and `if price % 2 == 1: odd_count += 1`.
=== starter
total = 0
odd_count = 0
# Your code here

=== solution
total = 0
odd_count = 0
for price in range(1, 13):
    total += price
    if price % 2 == 1:
        odd_count += 1
print(f"Total: {total}")
print(f"Odd prices: {odd_count}")
=== tests
code | Uses a for loop | /\bfor\b/
code | Uses += to accumulate | /\+=/
expr | total is 78 | total == 78
expr | odd_count is 6 | odd_count == 6
output | Prints both results | Total: 78\nOdd prices: 6
