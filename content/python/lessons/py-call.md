---
title: Callable Objects with __call__
kind: theory_practice
---
=== theory
Functions are objects you can call with `()`. Your own objects can be called too: define `__call__`, and `thing(...)` runs that method.

```python
class Stamp:
    def __init__(self, shop):
        self.shop = shop
        self.count = 0

    def __call__(self, card):
        self.count += 1
        return f"{card} stamped by {self.shop}"

stamp = Stamp("Bean There")
print(stamp("card #12"))
print(stamp.count)
```

```
card #12 stamped by Bean There
1
```

Why not a plain function? A callable object **remembers settings and state** between calls (here, the shop name and a counter), and you can read that state from outside, like `stamp.count`. A closure can remember values too, but an object makes them easy to see and use.

Callable objects fit anywhere a function does: in `map()`, as a `key=` for `sorted()`, or stored in a dict. The built-in `callable(x)` tells you whether `x` can be called.
=== task
A farmers' market runs price promotions. Write a `Discount` class:

1. `__init__(self, percent)` stores `percent` and sets `uses` to `0`.
2. `__call__(self, price)` adds 1 to `uses` and returns the discounted price, `price * (100 - percent) / 100`, rounded to 2 decimals.

Keep the given lines at the bottom. Expected output:

```
[6.0, 9.0, 2.4]
3
True
False
```
=== hint
Inside `__call__`: `self.uses += 1`, then `return round(price * (100 - self.percent) / 100, 2)`.
=== starter
class Discount:
    def __init__(self, percent):
        self.percent = percent
        self.uses = 0

    # Your code here: __call__


market_day = Discount(25)
prices = [8.0, 12.0, 3.2]
print([market_day(p) for p in prices])
print(market_day.uses)
print(callable(market_day))
print(callable(prices))
=== solution
class Discount:
    def __init__(self, percent):
        self.percent = percent
        self.uses = 0

    def __call__(self, price):
        self.uses += 1
        return round(price * (100 - self.percent) / 100, 2)


market_day = Discount(25)
prices = [8.0, 12.0, 3.2]
print([market_day(p) for p in prices])
print(market_day.uses)
print(callable(market_day))
print(callable(prices))
=== tests
expr | Calling applies the discount | Discount(10)(50.0) == 45.0 and Discount(50)(9.0) == 4.5 and Discount(0)(7.25) == 7.25
expr | Counts how often it was used | (lambda d: (d(10.0), d(20.0), d.uses == 2)[-1])(Discount(20))
expr | Instances are callable | callable(Discount(5))
code | Defines __call__ | /def\s+__call__\s*\(/
output | Prints the discounted prices | [6.0, 9.0, 2.4]\n3\nTrue\nFalse
=== quiz
? What does this print?
```python
class Echo:
    def __call__(self, word):
        return word * 2

shout = Echo()
print(shout("hey"))
```
- `hey`
+ `heyhey`
- A `TypeError: 'Echo' object is not callable`
> `shout("hey")` runs `__call__`, which repeats the word twice.

? What is the main advantage of a callable object over a plain function?
- It runs faster
+ It can keep settings and state between calls that you can read from outside
- It can be called without parentheses
> An object holds attributes, like a counter or a percentage, that live on between calls.

? Without `__call__`, what does `callable(obj)` return for an instance `obj`?
- `True`, because every object can be called
+ `False`
- `None`
> Instances are only callable when their class defines `__call__`. Classes and functions themselves are always callable.
