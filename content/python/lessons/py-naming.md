---
title: Naming Variables
kind: theory_practice
---
=== theory
Good names make code easy to read. Python's style is **snake_case**: all lowercase, words joined by underscores.

```python
high_score = 980
player_name = "Rex"
MAX_LEVEL = 50      # a constant
```

**The rules** (break them and Python shows an error):

- Use letters, digits and `_` only. No spaces or dashes.
- Don't start with a digit: `2nd_place` is invalid, `place_2` is fine.
- Don't use Python keywords like `True`, `if` or `for`.

**Case matters:** `score` and `Score` are two different variables.

**Constants:** a value that should never change, like a maximum, is written in `UPPER_CASE`. Python doesn't stop you changing it; it's a promise to other programmers.

Choose names that describe the value: `coffee_cups` beats `c` or `x`.
=== task
The starter has badly named variables. Create properly named versions:

1. `coffee_cups` with the value `2`.
2. `favorite_drink` with the value `"latte"`.
3. A constant `MAX_CUPS` with the value `4`.
4. Print them with one `print()` call so the output is exactly:

```
2 latte 4
```
=== hint
snake_case for normal variables, UPPER_CASE for the constant.
=== starter
c = 2
FavoriteDrink = "latte"
# Your code here
=== solution
coffee_cups = 2
favorite_drink = "latte"
MAX_CUPS = 4
print(coffee_cups, favorite_drink, MAX_CUPS)
=== tests
expr | coffee_cups is 2 | coffee_cups == 2
expr | favorite_drink is "latte" | favorite_drink == "latte"
expr | MAX_CUPS constant is 4 | MAX_CUPS == 4
output | Prints the three values | 2 latte 4
=== quiz
? Which of these is a valid variable name?
- `2nd_level`
- `level-2`
- `level 2`
+ `level_2`
> Names can use letters, digits and `_`, but can't start with a digit or contain dashes or spaces.

? Which name follows Python's snake_case style?
- `BikeCount`
- `bikeCount`
+ `bike_count`
> snake_case is all lowercase, with words joined by underscores.

? What does writing a name in UPPER_CASE, like `MAX_SPEED`, tell other programmers?
+ It's a constant: its value shouldn't change
- Python will refuse to let anyone change it
- It holds text instead of a number
> UPPER_CASE is a promise between programmers. Python doesn't actually stop you changing the value.
