---
title: Parameters and return
kind: theory_practice
---
=== theory
**Parameters** are names in the parentheses that receive values when the function is called. The values you pass in are called **arguments**.

`return` sends a value back to whoever called the function, so you can store it or use it in an expression:

```python
def double_xp(xp):
    return xp * 2

bonus = double_xp(40)
print(bonus)              # 80
print(double_xp(5) + 1)   # 11
```

A function can take several parameters, separated by commas:

```python
def area(width, height):
    return width * height
```

`print()` only *shows* a value; `return` *gives it back* for more work. A function with no `return` gives back `None`. As soon as `return` runs, the function stops.
=== task
Write a function `smoothie_price(fruits, size)` that returns the price of a smoothie: each fruit costs `2` coins, and the size adds a fixed amount — so the price is `fruits * 2 + size`.

Then store `smoothie_price(3, 4)` in `order` and print:

```
Smoothie costs 10 coins
```
=== hint
`return fruits * 2 + size` inside the function. Call it outside: `order = smoothie_price(3, 4)`.
=== starter
def smoothie_price(fruits, size):
    pass


# Your code here

=== solution
def smoothie_price(fruits, size):
    return fruits * 2 + size


order = smoothie_price(3, 4)
print(f"Smoothie costs {order} coins")
=== tests
code | Uses return | /\breturn\b/
expr | smoothie_price(3, 4) returns 10 | smoothie_price(3, 4) == 10
expr | Works for other orders | smoothie_price(0, 5) == 5 and smoothie_price(6, 1) == 13
expr | order is 10 | order == 10
output | Prints the price | Smoothie costs 10 coins
