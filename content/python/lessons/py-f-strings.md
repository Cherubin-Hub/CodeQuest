---
title: f-strings in Depth
kind: theory_practice
---
=== theory
You have already used f-strings like `f"Score: {score}"`. Time to unlock their full power!

**Any expression works inside `{}`**, not just a variable name. An *expression* is anything that produces a value, like `price * 2` or `lives - 1`. Python works it out and drops the result into the text:

```python
lives = 3
print(f"Lives left after the trap: {lives - 1}")  # Lives left after the trap: 2
```

**Format specs** go after a colon. The most useful one is `.2f`: show a number with exactly 2 decimals, which is perfect for money:

```python
latte = 4.5
print(f"Two lattes: {latte * 2:.2f}")  # Two lattes: 9.00
print(f"Pi-ish: {22 / 7:.3f}")         # Pi-ish: 3.143
```

| Spec | Meaning | `{7.5:...}` gives |
|---|---|---|
| `.2f` | 2 decimals | `7.50` |
| `.0f` | rounded, no decimals | `8` |
| `>6` | right-align in 6 spaces (optional extra) | `   7.5` |

One small surprise: a value exactly halfway rounds to the nearest **even** number, so `f"{2.5:.0f}"` shows `2` and `f"{3.5:.0f}"` shows `4`.
=== task
A shop sells `qty` potions of `item` at `price` coins each. Using **one f-string**, print the order with the total (`price * qty` calculated inside the braces) shown with 2 decimals.

Expected output:

```
4 x Health Potion = 14.00 coins
```
=== hint
Put the three values in braces in the right places. For the total, write the multiplication itself inside the braces and add `:.2f` right after it, before the `}`.
=== starter
item = "Health Potion"
price = 3.5
qty = 4

# Your code here
=== solution
item = "Health Potion"
price = 3.5
qty = 4

print(f"{qty} x {item} = {price * qty:.2f} coins")
=== tests
code | Uses an f-string | /\bf["']/
code | Formats with .2f | /:\.2f\}/
nocode | Calculates the total instead of typing it | /14\.00?/
output | Prints the order line | 4 x Health Potion = 14.00 coins
=== quiz
? What does this print?
```python
apples = 4
print(f"Apples left: {apples - 1}")
```
+ `Apples left: 3`
- `Apples left: apples - 1`
- `Apples left: 4 - 1`
> Python works out the expression inside the braces first, then puts the result into the text.

? What does `f"{5:.2f}"` show?
+ `5.00`
- `5`
- `5.2`
- `0.05`
> `.2f` always shows exactly 2 decimals, adding zeros when needed.

? What does this print?
```python
height = 9.87
print(f"{height:.1f} m")
```
- `9.8 m`
+ `9.9 m`
- `9.87 m`
- `10 m`
> `.1f` shows one decimal and rounds to the nearest one, so `9.87` becomes `9.9`. It doesn't just cut the extra digits off.
