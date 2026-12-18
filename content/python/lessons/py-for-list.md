---
title: Looping Over a List
kind: theory_practice
---
=== theory
You already loop over `range()` and over the characters of a string. A `for` loop can walk through a **list** the same way, handing you one item per round:

```python
badges = ["Bronze", "Silver", "Gold"]
for badge in badges:
    print(f"Unlocked: {badge}")
```

Output:

```
Unlocked: Bronze
Unlocked: Silver
Unlocked: Gold
```

Pick a loop variable name that describes **one** item (`badge` for a list called `badges`). Combine the loop with an accumulator to total up a list of numbers:

```python
coins = [5, 12, 3]
total = 0
for amount in coins:
    total += amount
print(total)   # 20
```
=== task
1. Loop over `snacks` and print `I love <snack>!` for each one.
2. Loop over `prices` and add them up in `total` (start it at `0`).
3. After the loops, print `Total: 7.25` using an f-string.

Expected output:

```
I love chips!
I love pretzels!
I love grapes!
Total: 7.25
```
=== hint
Use one loop per list: `for snack in ___:` for the messages, and a second loop over `prices` that adds each price to `total`. Create `total = 0` **before** the second loop, and print the total after it.
=== starter
snacks = ["chips", "pretzels", "grapes"]
prices = [2.5, 1.75, 3.0]

# Your code here

=== solution
snacks = ["chips", "pretzels", "grapes"]
prices = [2.5, 1.75, 3.0]

for snack in snacks:
    print(f"I love {snack}!")

total = 0
for price in prices:
    total += price

print(f"Total: {total}")
=== tests
code | Loops over snacks | /for\s+\w+\s+in\s+snacks\s*:/
code | Loops over prices | /for\s+\w+\s+in\s+prices\s*:/
expr | total is 7.25 | total == 7.25
output | Prints every snack and the total | I love chips!\nI love pretzels!\nI love grapes!\nTotal: 7.25
=== quiz
? What does this print?
```python
for color in ["red", "blue"]:
    print(color)
```
+ `red` and `blue`, on two lines
- `['red', 'blue']`, twice
- `0` and `1`, on two lines
> Each round, the loop variable holds the next **item** of the list, not its index.

? What does this print?
```python
total = 0
for n in [4, 6, 10]:
    total += n
print(total)
```
- `10`
+ `20`
- `0`
> `total` grows each round: 4, then 10, then 20. With `total = n` instead of `+=`, you would only get the last item, `10`.

? Where should `total = 0` go when you add up a list in a loop?
+ Before the loop
- Inside the loop, as its first line
- After the loop
> Inside the loop, `total` would be reset to `0` every round. It has to start once, before the loop.
