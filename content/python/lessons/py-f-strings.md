---
title: f-strings in Depth
kind: theory_practice
---
=== theory
You have already used f-strings like `f"Score: {score}"`. Time to unlock their full power!

**Any expression works inside `{}`**, not just a variable name. Python works it out and drops the result into the text:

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
=== task
A shop sells `qty` potions of `item` at `price` coins each. Using **one f-string**, print the order with the total (`price * qty` calculated inside the braces) shown with 2 decimals.

Expected output:

```
4 x Health Potion = 14.00 coins
```
=== hint
`print(f"{qty} x {item} = {price * qty:.2f} coins")`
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
nocode | Does not hard-code the total | /14\.00?/
output | Prints the order line | 4 x Health Potion = 14.00 coins
