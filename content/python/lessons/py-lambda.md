---
title: Lambda Expressions
kind: theory_practice
---
=== theory
Sometimes you need a tiny function just once, to hand it to another function. Writing a full `def` for that feels heavy. A **lambda** is a function written inline:

```python
lambda price: price * 2
```

That's the same as this `def`, but without a name:

```python
def double_price(price):
    return price * 2
```

The rules: `lambda`, then the parameters, a colon, and **one expression**. Whatever the expression produces is returned automatically, so there's no `return` keyword. A lambda can take several parameters, or none, and the expression can be a conditional expression:

```python
lambda w, h: w * h
lambda n: "even" if n % 2 == 0 else "odd"
```

Lambdas shine as arguments:

```python
def apply_to(values, func):
    return [func(v) for v in values]

print(apply_to([3, 8], lambda n: n + 1))   # [4, 9]
```

If you want to reuse a function by name, or it needs several statements, use `def`. Style guides advise against storing a lambda in a variable, since `def` does that job better.
=== task
A bakery has two helper functions, already written: `transform(items, func)` calls `func` on every item and returns the new list, and `keep(items, test)` returns the items for which `test` gives `True`.

Call them with **lambdas** (don't write any new `def`) to create:

1. `titled`: every name in `breads` in title case.
2. `bargains`: the prices in `prices` that are **less than 5**.
3. `long_names`: the names in `breads` with **more than 5** letters.

The starter prints them. Expected output:

```
['Rye', 'Sourdough', 'Bagel', 'Brioche']
[4, 2]
['sourdough', 'brioche']
```
=== hint
`transform(breads, lambda name: ...)`. For `keep`, the lambda's expression should be a comparison that gives `True` or `False`.
=== starter
def transform(items, func):
    return [func(item) for item in items]


def keep(items, test):
    return [item for item in items if test(item)]


breads = ["rye", "sourdough", "bagel", "brioche"]
prices = [4, 7, 2, 6]

titled = []      # use transform with a lambda
bargains = []    # use keep with a lambda
long_names = []  # use keep with a lambda

print(titled)
print(bargains)
print(long_names)
=== solution
def transform(items, func):
    return [func(item) for item in items]


def keep(items, test):
    return [item for item in items if test(item)]


breads = ["rye", "sourdough", "bagel", "brioche"]
prices = [4, 7, 2, 6]

titled = transform(breads, lambda name: name.title())
bargains = keep(prices, lambda price: price < 5)
long_names = keep(breads, lambda name: len(name) > 5)

print(titled)
print(bargains)
print(long_names)
=== tests
expr | titled has title-case names | titled == ["Rye", "Sourdough", "Bagel", "Brioche"]
expr | bargains keeps prices under 5 | bargains == [4, 2]
expr | long_names keeps names longer than 5 letters | long_names == ["sourdough", "brioche"]
code | Uses three lambdas | /lambda[\s\S]*lambda[\s\S]*lambda/
nocode | No new def functions | /def\s+(?!transform\b|keep\b)\w+/
output | Prints the three lists | ['Rye', 'Sourdough', 'Bagel', 'Brioche']\n[4, 2]\n['sourdough', 'brioche']
=== quiz
? What does this print?
```python
print((lambda n: n * 3)(4))
```
- `lambda`
+ `12`
- `444`
> The parentheses around the lambda make the function, and `(4)` calls it right away, so `n * 3` is `12`.

? Which of these can **not** go in a lambda's body?
- A conditional expression like `"hot" if t > 25 else "mild"`
- A function call like `len(word)`
+ A `for` loop statement
> A lambda's body is a single expression. Statements such as `for` loops, `if` blocks and `return` aren't allowed.

? Using the `keep` function from this lesson, what does `keep([3, 8, 1], lambda n: n > 2)` return?
- `[1]`
+ `[3, 8]`
- `[True, True, False]`
> `keep` returns the items for which the lambda gives `True`: 3 and 8.
