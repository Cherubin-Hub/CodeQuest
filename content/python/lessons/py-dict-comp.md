---
title: Dictionary Comprehensions
kind: theory_practice
---
=== theory
Swap the square brackets for curly braces and write `key: value` up front, and you get a **dict comprehension**:

```python
stages = ["Main", "Forest", "Tent"]
crowd = {stage: 0 for stage in stages}
print(crowd)
```

```
{'Main': 0, 'Forest': 0, 'Tent': 0}
```

To build one dict from another, loop over `.items()` and unpack each pair. Here every merch price goes up by 2:

```python
merch = {"tee": 20, "cap": 15, "poster": 8}
new_prices = {item: price + 2 for item, price in merch.items()}
print(new_prices)
```

```
{'tee': 22, 'cap': 17, 'poster': 10}
```

A filtering `if` works here too:

```python
cheap = {item: price for item, price in merch.items() if price < 10}
print(cheap)
```

```
{'poster': 8}
```

The pattern is `{key_expr: value_expr for item in iterable if condition}`. If two items produce the same key, the later one wins, just like assigning `d[key]` twice.

Like list comprehensions, a dict comprehension always builds a **new** dict, so `merch` above still holds the old prices. That makes it a safe way to prepare a changed copy, for example a sale price list, while keeping the original for later.
=== task
A music festival is setting up its app.

1. Create `name_lengths` with a dict comprehension: each band in `bands` maps to `len(band)`.
2. Write a function `add_fee(prices, fee)` that returns a **new** dict with `fee` added to every price. Don't change `prices`.
3. Create `budget`: only the tickets in `ticket_prices` that cost **less than 100**.

The starter prints them. Expected output:

```
{'The Lanterns': 12, 'Moss': 4, 'Echo Valley': 11}
{'day': 50, 'weekend': 115, 'vip': 255}
{'day': 45}
```
=== hint
Loop with `for name, price in prices.items()` and build `{name: price + fee ...}`.
=== starter
bands = ["The Lanterns", "Moss", "Echo Valley"]
ticket_prices = {"day": 45, "weekend": 110, "vip": 250}

name_lengths = {}  # replace with a dict comprehension


def add_fee(prices, fee):
    # Your code here
    return {}


budget = {}  # tickets under 100

print(name_lengths)
print(add_fee(ticket_prices, 5))
print(budget)
=== solution
bands = ["The Lanterns", "Moss", "Echo Valley"]
ticket_prices = {"day": 45, "weekend": 110, "vip": 250}

name_lengths = {band: len(band) for band in bands}


def add_fee(prices, fee):
    return {name: price + fee for name, price in prices.items()}


budget = {name: price for name, price in ticket_prices.items() if price < 100}

print(name_lengths)
print(add_fee(ticket_prices, 5))
print(budget)
=== tests
expr | name_lengths maps bands to lengths | name_lengths == {"The Lanterns": 12, "Moss": 4, "Echo Valley": 11}
expr | add_fee() returns a new dict | (lambda p: add_fee(p, 3) == {"kids": 13, "adult": 23} and p == {"kids": 10, "adult": 20})({"kids": 10, "adult": 20})
expr | budget keeps tickets under 100 | budget == {"day": 45}
code | Uses a dict comprehension | /\{[^{}:]+:[^{}]*\bfor\b[^{}]*\}/
output | Prints all three dicts | {'The Lanterns': 12, 'Moss': 4, 'Echo Valley': 11}\n{'day': 50, 'weekend': 115, 'vip': 255}\n{'day': 45}
=== quiz
? What does this print?
```python
rooms = ["lab", "dock"]
print({r: r.upper() for r in rooms})
```
- `['LAB', 'DOCK']`
+ `{'lab': 'LAB', 'dock': 'DOCK'}`
- `{'LAB': 'lab', 'DOCK': 'dock'}`
> The part before the colon is the key and the part after it is the value.

? To loop over both keys and values of `stock` in a dict comprehension, what do you write?
- `for k, v in stock`
+ `for k, v in stock.items()`
- `for k, v in stock.keys()`
> Looping over a dict directly gives only its keys. `.items()` gives `(key, value)` pairs you can unpack.

? What does this print?
```python
pairs = [("a", 1), ("b", 2), ("a", 3)]
print({k: v for k, v in pairs})
```
- `{'a': 1, 'b': 2}`
- `{'a': 1, 'b': 2, 'a': 3}`
+ `{'a': 3, 'b': 2}`
> Keys are unique. The second `"a"` overwrites the first value, but the key keeps its original position.
