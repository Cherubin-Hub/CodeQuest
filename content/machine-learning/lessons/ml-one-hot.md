---
title: One-Hot Encoding
kind: theory_practice
xp: 15
---
=== theory
Models do maths, so a feature like `colour = "red"` must become numbers. Numbering the categories (`red=0, green=1, blue=2`) is a trap: it tells the model that blue is "bigger" than red, and that green sits halfway between them.

**One-hot encoding** gives each category its own 0/1 column instead:

| colour | blue | green | red |
|--------|------|-------|-----|
| red    | 0    | 0     | 1   |
| blue   | 1    | 0     | 0   |
| green  | 0    | 1     | 0   |

Exactly one column is "hot" (1) per row. The list of categories is learned from the **training** data and sorted so the column order is stable. A category the encoder has never seen (say `"purple"` at prediction time) gets all zeros instead of crashing.

```python
categories = sorted(set(["red", "blue", "red", "green"]))  # ['blue', 'green', 'red']
```

> pandas: `pd.get_dummies(df["colour"])`. scikit-learn: `OneHotEncoder(handle_unknown="ignore")`.
=== task
1. Write `fit_categories(values)` that returns the **sorted** list of distinct values.
2. Write `encode(value, categories)` that returns a list of 0/1 integers, with a `1` at the position of `value` in `categories`, or all zeros if `value` isn't in `categories`.
3. Learn the categories from `train_cities`, then print the categories and the encoding of every city in `new_cities`, one list per line.
=== hint
`encode` is a comprehension: `[1 if c == value else 0 for c in categories]`. That automatically gives all zeros for an unseen value.
=== starter
train_cities = ["Paris", "Lima", "Oslo", "Lima", "Paris"]
new_cities = ["Oslo", "Paris", "Tokyo"]


def fit_categories(values):
    pass


def encode(value, categories):
    pass


# learn categories from train_cities, print them, then print each encoding
=== solution
train_cities = ["Paris", "Lima", "Oslo", "Lima", "Paris"]
new_cities = ["Oslo", "Paris", "Tokyo"]


def fit_categories(values):
    return sorted(set(values))


def encode(value, categories):
    return [1 if c == value else 0 for c in categories]


categories = fit_categories(train_cities)
print(categories)
for city in new_cities:
    print(encode(city, categories))
=== tests
expr | fit_categories() returns sorted distinct values | fit_categories(["b", "a", "b", "c"]) == ["a", "b", "c"]
expr | encode() puts a single 1 in the right column | encode("b", ["a", "b", "c"]) == [0, 1, 0] and encode("a", ["a", "b"]) == [1, 0]
expr | encode() gives all zeros for an unseen category | encode("z", ["a", "b", "c"]) == [0, 0, 0]
output | Prints the categories and encodings | ['Lima', 'Oslo', 'Paris']\n[0, 1, 0]\n[0, 0, 1]\n[0, 0, 0]
