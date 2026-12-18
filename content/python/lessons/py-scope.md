---
title: Local and Global Scope
kind: theory_practice
---
=== theory
Where a variable is created decides where it can be used — its **scope**.

- A variable made **inside** a function is **local**: it exists only while that function runs.
- A variable made at the top level of your file is **global**: functions can *read* it.

```python
bonus = 5                 # global

def score(points):
    total = points + bonus  # total is local
    return total

print(score(10))   # 15
# print(total)     # NameError: total only lives inside score()
```

Assigning to a name inside a function creates a *new local variable*, even if a global has the same name. Python does have a `global` keyword to change a global from inside a function, but it makes code hard to follow. The better habit: **pass values in as parameters and return the result**.

Lists are a special case you'll meet soon: changing a list's items inside a function changes the original list.
=== task
`coins` is a global variable. Write a function `add_coins(current, amount)` that **returns** `current + amount` (don't use `global`). Then update the global by assigning the result back:

```python
coins = add_coins(coins, 25)
```

Finally print:

```
Coins: 125
```
=== hint
The function needs just one line: `return` the sum of its two parameters. Below it, use the `coins = add_coins(...)` line from the task, then print with an f-string.
=== starter
coins = 100


def add_coins(current, amount):
    pass  # placeholder: replace this with your code


# Your code here

=== solution
coins = 100


def add_coins(current, amount):
    return current + amount


coins = add_coins(coins, 25)
print(f"Coins: {coins}")
=== tests
nocode | Does not use the global keyword | /\bglobal\b/
expr | add_coins returns the sum | add_coins(1, 2) == 3 and add_coins(40, 0) == 40
expr | coins is now 125 | coins == 125
output | Prints the new total | Coins: 125
=== quiz
? What does this print?
```python
lives = 3

def lose_life():
    lives = 2

lose_life()
print(lives)
```
+ `3`
- `2`
- An error
> `lives = 2` inside the function creates a new local variable. The global `lives` is never changed.

? What happens when this runs?
```python
def make_bonus():
    bonus = 50

make_bonus()
print(bonus)
```
- It prints `50`
- It prints `None`
+ It stops with a `NameError`
> `bonus` is local: it only exists while `make_bonus()` runs. Outside the function, there is no variable called `bonus`.

? What's the recommended way for a function to update a global number like `coins`?
+ Pass `coins` in as a parameter, return the new value and assign it back
- Write `coins = ...` inside the function
- Use the `global` keyword in every function
> Passing values in and returning results keeps each function easy to follow. Assigning inside a function only makes a local variable.
