---
title: map() and filter()
kind: theory_practice
---
=== theory
Two built-in higher-order functions handle very common jobs:

- `map(func, items)` calls `func` on every item.
- `filter(func, items)` keeps the items for which `func` returns something truthy.

```python
readings = ["7", "12", "3"]
numbers = list(map(int, readings))              # [7, 12, 3]
big = list(filter(lambda n: n > 5, numbers))    # [7, 12]
```

Both return **lazy** objects that produce values only when asked, so `print(map(int, readings))` shows something like `<map object at 0x...>`. Wrap them in `list()` to see the results.

Every `map` and `filter` has a comprehension twin:

```python
numbers = [int(r) for r in readings]
big = [n for n in numbers if n > 5]
```

Which should you pick? `map` reads nicely when you already have a named function, like `map(int, ...)` or `map(str.upper, ...)`. When you would need a lambda, most Python programmers find the comprehension clearer. Both are correct, so choose the one that reads best.
=== task
A weather station sends its temperatures as one text line.

1. Write `parse_readings(text)` that splits `text` on commas and returns a list of ints, using `map()` with `int`.
2. Write `only_warm(temps, limit)` that returns a list of the temperatures that are **at least** `limit`, using `filter()` with a lambda.
3. Create `labels` from `warm` with `map()` and a lambda, turning each number into a string like `"15C"`.

The starter prints the results, including a check that your `filter` matches a comprehension. Expected output:

```
[12, 15, 9, 21, 18]
[15, 21, 18]
['15C', '21C', '18C']
True
```
=== hint
`list(map(int, text.split(",")))`. For the labels, the lambda can return an f-string: `lambda t: f"{t}C"`.
=== starter
def parse_readings(text):
    # Your code here
    return []


def only_warm(temps, limit):
    # Your code here
    return []


temps = parse_readings("12,15,9,21,18")
warm = only_warm(temps, 15)
labels = []  # use map() and a lambda

print(temps)
print(warm)
print(labels)
print(warm == [t for t in temps if t >= 15])
=== solution
def parse_readings(text):
    return list(map(int, text.split(",")))


def only_warm(temps, limit):
    return list(filter(lambda t: t >= limit, temps))


temps = parse_readings("12,15,9,21,18")
warm = only_warm(temps, 15)
labels = list(map(lambda t: f"{t}C", warm))

print(temps)
print(warm)
print(labels)
print(warm == [t for t in temps if t >= 15])
=== tests
expr | parse_readings returns a list of ints | parse_readings("3,40,7") == [3, 40, 7]
expr | only_warm keeps temperatures at or above the limit | only_warm([5, 20, 11, 10], 11) == [20, 11]
expr | labels end in C | labels == ["15C", "21C", "18C"]
code | Uses map() with int | /map\s*\(\s*int\s*,/
code | Uses filter() | /filter\s*\(/
output | Prints the station report | [12, 15, 9, 21, 18]\n[15, 21, 18]\n['15C', '21C', '18C']\nTrue
=== quiz
? What does this print?
```python
print(map(len, ["owl", "heron"]))
```
- `[3, 5]`
- `(3, 5)`
+ Something like `<map object at 0x...>`
> `map()` is lazy: it returns a map object. Wrap it in `list()` to see `[3, 5]`.

? What does this return?
```python
list(filter(lambda w: len(w) > 3, ["owl", "heron", "kite"]))
```
- `[False, True, True]`
+ `['heron', 'kite']`
- `['owl']`
> `filter` keeps the original items for which the lambda returns `True`. It doesn't return the `True`/`False` values themselves.

? Which comprehension gives the same list as `list(map(str.upper, names))`?
+ `[n.upper() for n in names]`
- `[n for n in names if n.upper()]`
- `[str.upper for n in names]`
> `map` transforms every item, so the comprehension's expression must call `upper()` on each name. The second one filters, and the third stores the method itself.
