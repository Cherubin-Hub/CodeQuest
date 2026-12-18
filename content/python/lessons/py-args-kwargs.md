---
title: Flexible Arguments with *args and **kwargs
kind: theory_practice
---
=== theory
Some functions don't know in advance how many values they'll get. A star in front of a parameter collects all the extra **positional** arguments into a **tuple**:

```python
def tip_jar(*coins):
    print(coins, sum(coins))

tip_jar(2, 5, 1)
tip_jar()
```

```
(2, 5, 1) 8
() 0
```

Two stars collect extra **keyword** arguments into a **dict**, in the order they were passed:

```python
def brew(bean, **options):
    print(bean, options)

brew("Kenya", grind="fine", cups=2)
```

```
Kenya {'grind': 'fine', 'cups': 2}
```

The names `args` and `kwargs` are only a habit; the stars do the work.

Stars also work the other way, **in a call**. `*` spreads a list into separate positional arguments, and `**` spreads a dict into keyword arguments:

```python
order = [3, 4, 2]
tip_jar(*order)                 # same as tip_jar(3, 4, 2)
settings = {"grind": "coarse"}
brew("Peru", **settings)        # same as brew("Peru", grind="coarse")
```
=== task
You're coding the checkout at a bike rental shop.

1. Write `order_total(*prices)` that returns the sum of all the prices it receives (`0` when there are none).
2. Write `describe_bike(name, **specs)`. It returns `"<name>: key=value, key=value"` with every spec in the order given, joined by `", "`. With no specs, it returns just the name.
3. Below the functions, the starter prints four results. Change the two calls marked with a comment so they **unpack** `basket` with `*` and `bike` with `**`.

Expected output:

```
10.0
0
Comet: gears=21, color=teal
Bolt
```
=== hint
`specs` is a dict, so `specs.items()` gives you each key and value. Build the `key=value` pieces in a list comprehension, then `", ".join(...)` them.
=== starter
def order_total(*prices):
    # Your code here
    pass


def describe_bike(name, **specs):
    # Your code here
    pass


basket = [4.5, 3.0, 2.5]
bike = {"gears": 21, "color": "teal"}

print(order_total())  # unpack basket into this call
print(order_total())
print(describe_bike("Comet"))  # unpack bike into this call
print(describe_bike("Bolt"))
=== solution
def order_total(*prices):
    return sum(prices)


def describe_bike(name, **specs):
    if not specs:
        return name
    parts = [f"{key}={value}" for key, value in specs.items()]
    return f"{name}: {', '.join(parts)}"


basket = [4.5, 3.0, 2.5]
bike = {"gears": 21, "color": "teal"}

print(order_total(*basket))
print(order_total())
print(describe_bike("Comet", **bike))
print(describe_bike("Bolt"))
=== tests
expr | order_total adds any number of prices | order_total(1, 2, 3) == 6 and order_total(7) == 7 and order_total() == 0
expr | describe_bike lists specs in order | describe_bike("Zip", size="M", bell=True) == "Zip: size=M, bell=True" and describe_bike("Dot") == "Dot"
code | Collects extra arguments with * and ** | /def\s+order_total\s*\(\s*\*\w+[\s\S]*def\s+describe_bike\s*\([^)]*\*\*\w+/
code | Unpacks basket and bike in the calls | /order_total\s*\(\s*\*\s*basket\s*\)[\s\S]*\*\*\s*bike\b/
output | Prints the four results | 10.0\n0\nComet: gears=21, color=teal\nBolt
=== quiz
? What does this print?
```python
def pack(*items):
    print(type(items).__name__, len(items))

pack("tent", "lamp")
```
- `list 2`
+ `tuple 2`
- `tuple 1`
> A starred parameter gathers the extra positional arguments into a tuple, here holding 2 items.

? Inside `def setup(**options)`, what is `options` after the call `setup(theme="dark", volume=7)`?
- `["theme", "volume"]`
- `("dark", 7)`
+ `{'theme': 'dark', 'volume': 7}`
> Double-star parameters collect keyword arguments into a dict, keeping the order they were passed.

? Given `def area(width, height)` and `size = [3, 5]`, which call passes 3 and 5 as two separate arguments?
- `area(size)`
+ `area(*size)`
- `area(**size)`
> A single star spreads a list into positional arguments. `area(size)` passes one list, and `**` needs a dict.
