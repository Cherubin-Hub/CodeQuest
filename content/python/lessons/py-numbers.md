---
title: Numbers
kind: theory_practice
---
=== theory
Python has two everyday number types:

| Type | Meaning | Examples |
|------|---------|----------|
| `int` | whole number | `7`, `0`, `-3` |
| `float` | number with a decimal point | `2.5`, `0.75`, `10.0` |

```python
lives = 3        # int
speed = 1.5      # float
print(lives + 2)     # 5
print(speed * 2)     # 3.0
```

Mix an int with a float and the result is a float. And here's a Python surprise: **division with `/` always gives a float**, even when it divides evenly:

```python
print(10 / 2)    # 5.0
print(7 / 2)     # 3.5
```

Numbers never use quotes. `"42"` is a string that just looks like a number, while `42` is a real number you can do math with.
=== task
A pizza with `slices = 12` is shared by `friends = 4`.

1. Create `per_friend` as `slices / friends`.
2. Create `price` with the float value `8.5`.
3. Print `per_friend`, then print `price`.

Expected output:

```
3.0
8.5
```
=== hint
`/` gives `3.0`, not `3`. That's expected!
=== starter
slices = 12
friends = 4
# Your code here
=== solution
slices = 12
friends = 4
per_friend = slices / friends
price = 8.5
print(per_friend)
print(price)
=== tests
expr | per_friend is the float 3.0 | isinstance(per_friend, float) and per_friend == 3.0
expr | price is the float 8.5 | isinstance(price, float) and price == 8.5
code | Divides with / | /slices\s*/\s*friends/
output | Prints both values | 3.0\n8.5
=== quiz
? What does this print?
```python
print(9 / 3)
```
- `3`
+ `3.0`
- `3.3`
> Dividing with `/` always gives a float, even when the numbers divide evenly.

? Which of these is a float?
+ `4.0`
- `4`
- `"4.5"`
> A float has a decimal point. `4` is an int, and `"4.5"` is a string because it's in quotes.

? What does this print?
```python
lives = 2
print(lives + 0.5)
```
- `2`
+ `2.5`
- An error, because you can't add an int and a float
> Mixing an int with a float works fine, and the result is a float.
