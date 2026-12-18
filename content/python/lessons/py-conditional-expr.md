---
title: Conditional Expressions
kind: theory_practice
---
=== theory
An `if`/`else` statement that only picks between two values can shrink into one line, called a **conditional expression**:

```python
temp = -2
sky = "frosty" if temp <= 0 else "mild"
print(sky)
```

```
frosty
```

Read it as "`frosty` if the condition is true, else `mild`". The pattern is `value_if_true if condition else value_if_false`, and the `else` part is required. Because it's an expression, it gives back a value: you can store it, return it or print it.

It also works inside a comprehension, to **change** each item instead of dropping some:

```python
readings = [14, 999, 11]
fixed = [r if r != 999 else 0 for r in readings]
print(fixed)
```

```
[14, 0, 11]
```

Watch the position:

| Goal | Where the `if` goes |
|---|---|
| Keep only some items | at the end: `[r for r in data if r > 0]` |
| Choose between two values | before `for`, with `else`: `[a if r > 0 else b for r in data]` |

Use it for short choices. For anything with three or more branches, a normal `if`/`elif` is clearer.
=== task
A weather station sends `999` when a sensor glitches.

1. Write a function `frost_label(temp)` that returns `"frost"` when `temp` is `0` or below, and `"clear"` otherwise. Use **one** `return` line with a conditional expression.
2. Create `cleaned` with a comprehension over `sensor`: replace every `999` with `None` and keep the other readings as they are.
3. Create `labels`: `frost_label(t)` for every reading in `cleaned` that **is not** `None` (a filtering `if`).

The starter prints them. Expected output:

```
[12, -3, None, 7, 0, None]
['clear', 'frost', 'clear', 'frost']
```
=== hint
`[r if r != 999 else None for r in sensor]`, then `[frost_label(t) for t in cleaned if t is not None]`.
=== starter
sensor = [12, -3, 999, 7, 0, 999]


def frost_label(temp):
    # Your code here
    pass


cleaned = []  # replace 999 with None
labels = []  # frost_label() for every real reading

print(cleaned)
print(labels)
=== solution
sensor = [12, -3, 999, 7, 0, 999]


def frost_label(temp):
    return "frost" if temp <= 0 else "clear"


cleaned = [r if r != 999 else None for r in sensor]
labels = [frost_label(t) for t in cleaned if t is not None]

print(cleaned)
print(labels)
=== tests
expr | frost_label() picks the right word | frost_label(-5) == "frost" and frost_label(0) == "frost" and frost_label(1) == "clear"
code | Uses a conditional expression | /\bif\b[^\n:]*\belse\b/
expr | cleaned replaces 999 with None | cleaned == [12, -3, None, 7, 0, None]
expr | labels skips the missing readings | labels == ["clear", "frost", "clear", "frost"]
output | Prints both lists | [12, -3, None, 7, 0, None]\n['clear', 'frost', 'clear', 'frost']
=== quiz
? What does this print?
```python
stock = 0
print("sold out" if stock == 0 else "available")
```
+ `sold out`
- `available`
- `True`
> The condition `stock == 0` is `True`, so the expression gives the value before `if`.

? What does this print?
```python
scores = [4, 9, 6]
print([s if s > 5 else 0 for s in scores])
```
- `[9, 6]`
+ `[0, 9, 6]`
- `[4]`
- `[False, True, True]`
> A conditional expression before `for` changes items instead of dropping them, so the list keeps all three positions.

? Which line is a syntax error?
- `x = "big" if n > 10 else "small"`
+ `x = "big" if n > 10`
- `x = [v for v in data if v > 10]`
> A conditional expression needs an `else`, because it must always produce a value. A filtering `if` at the end of a comprehension is the only `if` that stands alone.
