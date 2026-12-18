---
title: Parameters and return
kind: theory_practice
---
=== theory
A **parameter** is a name in the `def` line's parentheses. It receives a value when the function is called. An **argument** is the actual value you put in the parentheses of the call. In the example below, `xp` is the parameter and `40` is the argument.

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
Inside the function, `return` the price formula from the task instead of printing it. Outside the function, store the result of the call: `order = smoothie_price(___, ___)`.
=== starter
def smoothie_price(fruits, size):
    pass  # placeholder: replace this with your code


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
=== quiz
? In this code, which one is the **argument**?
```python
def add_tip(bill):
    return bill + 5

add_tip(20)
```
+ `20`
- `bill`
- `add_tip`
> `bill` is the parameter, the name in the `def` line. `20` is the argument, the value passed in when calling.

? What does this print?
```python
def add_bonus(points):
    total = points + 10

print(add_bonus(5))
```
- `15`
+ `None`
- `points + 10`
> The function calculates `total` but never returns it. A function with no `return` gives back `None`.

? What does this print?
```python
def triple(n):
    return n * 3
    print("done")

print(triple(4))
```
+ `12`
- `12`, then `done`
- `done`, then `12`
- `None`
> `return` stops the function right away, so the `print("done")` line below it never runs.
