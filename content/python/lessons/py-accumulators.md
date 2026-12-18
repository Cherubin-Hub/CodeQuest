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

Text can be an accumulator too. Start with an empty string `""` and use `+=` to glue more text onto its end. Inside a string, `"\n"` is the **newline character**: when printed, it starts a new line.

```python
trail = ""
for step in range(3):
    trail += "#"
print(trail)                     # ###
print("Start" + "\n" + "Finish")  # Start, then Finish on the next line
```

Common starting values: `0` for sums and counts, `1` for products, `""` for text.
=== task
A coffee shop sells cups priced from `1` to `12` coins (one cup of each price). Loop over `range(1, 13)` and:

- add every price to `total`
- count how many prices are **odd** in `odd_count`
- for every odd price, add one `"*"` to the string `stars`

Then print:

```
Total: 78
Odd prices: 6
Stars: ******
```
=== hint
All three accumulators already start before the loop. Inside it, add `price` to `total` every round. Only when the price is odd (`price % 2 == 1`), add 1 to `odd_count` and `"*"` to `stars`.
=== starter
total = 0
odd_count = 0
stars = ""
# Your code here

=== solution
total = 0
odd_count = 0
stars = ""
for price in range(1, 13):
    total += price
    if price % 2 == 1:
        odd_count += 1
        stars += "*"
print(f"Total: {total}")
print(f"Odd prices: {odd_count}")
print(f"Stars: {stars}")
=== tests
code | Uses a for loop | /\bfor\b/
code | Adds to the accumulators inside the loop | /\+=|\b(\w+)\s*=\s*\1\s*\+/
expr | total is 78 | total == 78
expr | odd_count is 6 | odd_count == 6
expr | stars is six stars | stars == "******"
output | Prints all three results | Total: 78\nOdd prices: 6\nStars: ******
=== quiz
? What does this print?
```python
total = 0
for n in range(1, 4):
    total += n
print(total)
```
- `3`
+ `6`
- `10`
- `0`
> The loop adds 1, 2 and 3 (the stop value 4 isn't included), so `total` ends at 6.

? What does this print?
```python
line = ""
for i in range(3):
    line += "*"
print(line)
```
- `*`
+ `***`
- `****`
> The loop runs 3 times, and each round glues one more `*` onto the end of `line`.

? Where should you write `total = 0` for a running total?
+ Before the loop
- Inside the loop, as its first line
- After the loop
> Inside the loop, `total` would be reset to 0 every round. Create it once, before the loop starts.
