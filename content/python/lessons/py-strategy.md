---
title: The Strategy Pattern
kind: theory_practice
---
=== theory
Sometimes a class needs to do one job in several interchangeable ways: plan the fastest route or the most scenic one, sort by price or by rating. Instead of a growing `if`/`elif` chain inside the class, pass the "way of doing it" in from outside. That swappable piece is a **strategy**.

In Python a strategy is often just a function, because functions are values:

```python
def fastest(trails):
    return min(trails, key=lambda t: t["km"])

def prettiest(trails):
    return max(trails, key=lambda t: t["views"])

class TrailGuide:
    def __init__(self, trails, chooser):
        self.trails = trails
        self.chooser = chooser          # the strategy

    def suggest(self):
        return self.chooser(self.trails)["name"]

trails = [{"name": "Fern Loop", "km": 4, "views": 6},
          {"name": "Ridge Path", "km": 9, "views": 10}]
guide = TrailGuide(trails, fastest)
print(guide.suggest())      # Fern Loop
guide.chooser = prettiest   # swap the strategy at runtime
print(guide.suggest())      # Ridge Path
```

`TrailGuide` never needs to change when you invent a new strategy. Any callable with the right parameters fits, whether it's a function, a lambda or an object with `__call__`.
=== task
The plant shop offers three ways to ship an order. Write them as strategy functions that take the order's `weight` in kg and return the shipping cost:

- `standard(weight)`: `4 + weight * 0.5`
- `express(weight)`: `10 + weight * 1.5`
- `pickup(weight)`: `0`

Then write a class `PlantOrder`:

- `__init__(self, subtotal, weight, shipping)` stores all three; `shipping` is a strategy function.
- `shipping_cost(self)` returns the result of calling the strategy with the order's weight.
- `total(self)` returns `subtotal` plus the shipping cost.

Don't check the strategy's name with `if`: just call it. Finally, run the program at the bottom of the starter. It loops over the `SHIPPING` dict, swaps the strategy each time and prints the total.

Expected output:

```
standard: $37.00
express: $49.00
pickup: $30.00
```
=== hint
`shipping_cost` is one line: `return self.shipping(self.weight)`. The program sets `order.shipping = rule` before each print.
=== starter
# Shipping strategies


# PlantOrder class


# The program (uncomment it when your code is ready)
# SHIPPING = {"standard": standard, "express": express, "pickup": pickup}
# order = PlantOrder(30, 6, standard)
# for name, rule in SHIPPING.items():
#     order.shipping = rule
#     print(f"{name}: ${order.total():.2f}")
=== solution
def standard(weight):
    return 4 + weight * 0.5


def express(weight):
    return 10 + weight * 1.5


def pickup(weight):
    return 0


class PlantOrder:
    def __init__(self, subtotal, weight, shipping):
        self.subtotal = subtotal
        self.weight = weight
        self.shipping = shipping

    def shipping_cost(self):
        return self.shipping(self.weight)

    def total(self):
        return self.subtotal + self.shipping_cost()


SHIPPING = {"standard": standard, "express": express, "pickup": pickup}
order = PlantOrder(30, 6, standard)
for name, rule in SHIPPING.items():
    order.shipping = rule
    print(f"{name}: ${order.total():.2f}")
=== tests
output | Prints the total for every strategy | standard: $37.00\nexpress: $49.00\npickup: $30.00
expr | The three strategies compute the right costs | standard(2) == 5 and express(2) == 13 and pickup(50) == 0
expr | total() adds the strategy's cost | PlantOrder(10, 2, express).total() == 23 and PlantOrder(12, 4, pickup).shipping_cost() == 0
expr | Any new strategy can be plugged in | PlantOrder(10, 2, lambda w: w * 100).total() == 210
nocode | Doesn't pick the strategy with if/elif on its name | /==\s*["'](standard|express|pickup)["']/
=== quiz
? What is the main idea of the strategy pattern?
- Every class inherits its algorithm from one shared parent
+ The interchangeable part of a job is passed in, so it can be swapped without editing the class
- A class checks a setting with `if`/`elif` to pick its behaviour
> The class calls whatever strategy it was given. New strategies need no changes to the class.

? What does this print?
```python
def loud(text):
    return text.upper()

def quiet(text):
    return text.lower()

class Speaker:
    def __init__(self, style):
        self.style = style

    def say(self, text):
        return self.style(text) + "!"

s = Speaker(loud)
s.style = quiet
print(s.say("Hello"))
```
- `HELLO!`
+ `hello!`
- `Hello!`
> The strategy was swapped to `quiet` before `say()` ran.

? Which of these can be passed as a strategy to `TrailGuide(trails, chooser)` from the theory?
- Only a function defined with `def`
- Only a subclass of `TrailGuide`
+ Any callable that takes the trails list, such as a function, a lambda or an object with `__call__`
> Python only cares that `self.chooser(self.trails)` can be called. That's duck typing at work.
