---
title: Arithmetic Operators
kind: theory_practice
---
=== theory
Python is a great calculator. The basic operators are:

| Operator | Meaning | Example | Result |
|----------|---------|---------|--------|
| `+` | add | `8 + 2` | `10` |
| `-` | subtract | `8 - 2` | `6` |
| `*` | multiply | `8 * 2` | `16` |
| `/` | divide | `8 / 2` | `4.0` |

Python follows the usual maths order: `*` and `/` happen before `+` and `-`. Use parentheses to change the order:

```python
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
```

You can calculate with variables and store the result in a new one:

```python
apples = 6
apple_price = 2
total = apples * apple_price
print(f"Total: {total}")   # Total: 12
```

That `f"..."` is an **f-string**: anything inside `{}` is replaced by its value. Handy for printing results!
=== task
A snack shop sells `chips` at 3 coins each and `sodas` at 2 coins each.

1. Create `total_cost` = (chips times 3) + (sodas times 2).
2. Create `change` = `wallet` minus `total_cost`.
3. Print exactly:

```
Cost: 13
Change: 7
```
=== hint
`total_cost = chips * 3 + sodas * 2`
=== starter
chips = 3
sodas = 2
wallet = 20
# Your code here
=== solution
chips = 3
sodas = 2
wallet = 20
total_cost = chips * 3 + sodas * 2
change = wallet - total_cost
print(f"Cost: {total_cost}")
print(f"Change: {change}")
=== tests
expr | total_cost is 13 | total_cost == 13
expr | change is 7 | change == 7
code | Calculates with the variables | /chips\s*\*\s*3/
output | Prints cost and change | Cost: 13\nChange: 7
