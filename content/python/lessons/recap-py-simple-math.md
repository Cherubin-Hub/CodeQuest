---
title: Recap: Simple Math
kind: mastery
---
=== theory
Quick recap of your math toolkit:

- `+ - * /` for basic math (`/` always gives a float).
- `//` for whole groups, `%` for the leftover.
- `**` for powers, and `+=`, `-=`, `*=`, `/=` to update a variable.
- `== != > < >= <=` compare values and give `True` or `False`.

Let's combine them in one quest!
=== task
You collected `gems = 47` and want to pack them into bags of `bag_size = 10`.

1. Create `full_bags` (how many full bags) and `loose` (gems left over).
2. You find 3 more gems: add `3` to `loose` with `+=`.
3. Create `bonus` = `2 ** full_bags`.
4. Create `enough`: is `bonus` greater than `10`?
5. Print exactly:

```
Bags: 4
Loose: 10
Bonus: 16
Enough: True
```
=== hint
Divide `gems` by `bag_size` twice: once with `//` for the full bags, and once with `%` for the gems left over.
=== starter
gems = 47
bag_size = 10
# Your code here
=== solution
gems = 47
bag_size = 10
full_bags = gems // bag_size
loose = gems % bag_size
loose += 3
bonus = 2 ** full_bags
enough = bonus > 10
print(f"Bags: {full_bags}")
print(f"Loose: {loose}")
print(f"Bonus: {bonus}")
print(f"Enough: {enough}")
=== tests
expr | full_bags and loose are right | full_bags == 4 and loose == 10
expr | bonus and enough are right | bonus == 16 and enough is True
code | Uses //, %, += and ** | /^(?=[\s\S]*\/\/)(?=[\s\S]*%)(?=[\s\S]*\+=)(?=[\s\S]*\*\*)/
output | Prints the summary | Bags: 4\nLoose: 10\nBonus: 16\nEnough: True
