---
title: Functions Are Values
kind: theory_practice
---
=== theory
In Python, a function is a value, just like a number or a list. The name **without** parentheses is the function itself; adding `()` **calls** it.

```python
def sparkle(points):
    return points + 10

boost = sparkle          # no (): boost now names the same function
print(boost(5))          # 15
print(boost.__name__)    # sparkle
```

Because functions are values, you can keep them in lists and dicts, and pass them into other functions:

```python
def triple(points):
    return points * 3

combo = [sparkle, triple]
for move in combo:
    print(move(2))       # 12, then 6

def use_twice(func, value):
    return func(func(value))

print(use_twice(triple, 1))   # 9
```

A function that takes or returns another function is called a **higher-order function**. `use_twice` is one. A dict of functions is handy for menus and commands: look up the name, then call what you find.
=== task
An arcade machine has three power-ups, already written for you: `double`, `add_bonus` and `halve`.

1. Fill the `power_ups` dict so the keys `"double"`, `"bonus"` and `"halve"` map to those three **functions** (no parentheses!).
2. Write `use_power_up(points, name)` that looks up `name` in `power_ups` and returns the result of calling that function on `points`.
3. Write `apply_all(points, steps)`. `steps` is a list of functions: apply them one after another, feeding each result into the next, and return the final value. An empty list returns `points` unchanged.

The starter already prints the results. Expected output:

```
240
125
10
double: 80
bonus: 90
halve: 20
```
=== hint
`power_ups[name]` gives you a function, so `power_ups[name](points)` calls it. In `apply_all`, loop over `steps` and keep reassigning `points = step(points)`.
=== starter
def double(points):
    return points * 2


def add_bonus(points):
    return points + 50


def halve(points):
    return points // 2


power_ups = {}  # map the names to the functions


def use_power_up(points, name):
    # Your code here
    pass


def apply_all(points, steps):
    # Your code here
    pass


print(use_power_up(120, "double"))
print(apply_all(100, [double, add_bonus, halve]))
print(apply_all(10, []))
for name, power in power_ups.items():
    print(f"{name}: {power(40)}")
=== solution
def double(points):
    return points * 2


def add_bonus(points):
    return points + 50


def halve(points):
    return points // 2


power_ups = {"double": double, "bonus": add_bonus, "halve": halve}


def use_power_up(points, name):
    return power_ups[name](points)


def apply_all(points, steps):
    for step in steps:
        points = step(points)
    return points


print(use_power_up(120, "double"))
print(apply_all(100, [double, add_bonus, halve]))
print(apply_all(10, []))
for name, power in power_ups.items():
    print(f"{name}: {power(40)}")
=== tests
expr | power_ups holds the three functions | power_ups == {"double": double, "bonus": add_bonus, "halve": halve}
expr | use_power_up calls the right function | use_power_up(9, "bonus") == 59 and use_power_up(9, "halve") == 4
expr | apply_all runs the steps in order | apply_all(7, [double, double]) == 28 and apply_all(5, []) == 5 and apply_all(3, [add_bonus, str]) == "53"
output | Prints the arcade results | 240\n125\n10\ndouble: 80\nbonus: 90\nhalve: 20
=== quiz
? What does this print?
```python
def cheer(word):
    return word.upper() + "!"

shout = cheer
print(shout("go"))
```
- `cheer`
+ `GO!`
- An error, because `shout` was never defined with `def`
> `shout = cheer` makes a second name for the same function, so calling `shout` runs `cheer`.

? What is the difference between `tools = [len]` and `tools = [len()]`?
+ The first stores the function; the second tries to call it right away
- There is no difference
- The first is an error; functions can't go in lists
> Without parentheses you store the function itself. `len()` calls it immediately (and fails, because it needs an argument).

? What does this print?
```python
actions = [min, max, sum]
print(actions[2]([4, 1, 5]))
```
- `5`
- `1`
+ `10`
> `actions[2]` is `sum`, so this is `sum([4, 1, 5])`, which is 10.
