---
title: Converting with int() and float()
kind: theory_practice
---
=== theory
Data often arrives as text, like `"25"` read from a form or a save file. You can't do math with text, so convert it first:

```python
gems_text = "25"
gems = int(gems_text)        # 25 (an int)
print(gems + 5)              # 30

speed = float("1.75")        # 1.75 (a float)
print(speed * 2)             # 3.5
```

A few rules to remember:

- `int()` on a float **cuts off** the decimals, it does not round: `int(4.99)` is `4`.
- `float()` on a whole number adds `.0`: `float(8)` is `8.0`.
- `int("3.5")` does **not** work. The text must look like a whole number, so Python stops with a `ValueError`. Use `float("3.5")` instead.
- Text that isn't a number at all, like `int("ten")`, also raises a `ValueError`.
=== task
Convert the given values:

1. `coins` = `coins_text` as an int
2. `bonus` = `bonus_text` as a float
3. `floors` = `height` as an int (decimals cut off)

Then print `coins + 30`, `bonus * 2` and `floors`, each on its own line. Expected output:

```
150
5.0
3
```
=== hint
Whole-number text needs `int()`, decimal text needs `float()`. For `floors`, `int()` on `height` cuts the decimals off, which is just what you want here.
=== starter
coins_text = "120"
bonus_text = "2.5"
height = 3.9

# Your code here
=== solution
coins_text = "120"
bonus_text = "2.5"
height = 3.9

coins = int(coins_text)
bonus = float(bonus_text)
floors = int(height)

print(coins + 30)
print(bonus * 2)
print(floors)
=== tests
expr | coins is the int 120 | coins == 120 and type(coins) is int
expr | bonus is the float 2.5 | bonus == 2.5 and type(bonus) is float
expr | floors is the int 3 | floors == 3 and type(floors) is int
code | Converts coins_text with int() | /int\s*\(\s*coins_text/
output | Prints 150, 5.0 and 3 | 150\n5.0\n3
=== quiz
? What does this print?
```python
print(int(7.9))
```
+ `7`
- `8`
- `7.9`
> `int()` cuts off the decimals. It never rounds up.

? What does this print?
```python
cups = "3"
print(int(cups) + 2)
```
+ `5`
- `32`
- An error, because `cups` is text
> `int(cups)` turns the text `"3"` into the number `3` first, so the addition works.

? What happens when Python runs `int("4.5")`?
- You get `4`
- You get `5`
+ The program stops with a `ValueError`
> The text must look like a whole number for `int()`. Use `float("4.5")` for decimal text.
