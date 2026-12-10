---
title: Features and Labels
kind: theory_practice
xp: 10
---
=== theory
Each row of a supervised dataset has two parts:

- **Features** (often called `X`): the inputs the model looks at, like a flat's size and number of rooms.
- **Label** or **target** (often called `y`): the answer we want to predict, like the price.

Models want features as a **list of numbers per row** and the labels as a separate list, in the same order:

```python
rows = [
    {"size": 50, "rooms": 2, "price": 150},
    {"size": 80, "rooms": 3, "price": 240},
]
X = [[50, 2], [80, 3]]   # one inner list per row
y = [150, 240]           # one label per row
```

The convention is a capital `X` (a table, 2-D) and a lowercase `y` (a column, 1-D). Row `i` of `X` always belongs with `y[i]`: never shuffle one without the other.

> In pandas this is `X = df[["size", "rooms"]]` and `y = df["price"]`.
=== task
Write `to_xy(rows, feature_keys, label_key)` that returns a tuple `(X, y)`:

- `X` is a list with one inner list per row, holding that row's values for `feature_keys`, **in that order**.
- `y` is the list of each row's `label_key` value.

Then call it on `flats` with features `["size", "rooms"]` and label `"price"`, and print `X` and `y` on two lines.
=== hint
Start with `X = []` and `y = []`. For each row, build `[row[k] for k in feature_keys]` and append it to `X`, then append `row[label_key]` to `y`. Finish with `return X, y`.
=== starter
flats = [
    {"size": 50, "rooms": 2, "floor": 3, "price": 150},
    {"size": 80, "rooms": 3, "floor": 1, "price": 240},
    {"size": 35, "rooms": 1, "floor": 5, "price": 110},
]


def to_xy(rows, feature_keys, label_key):
    pass


# call to_xy and print X and y
=== solution
flats = [
    {"size": 50, "rooms": 2, "floor": 3, "price": 150},
    {"size": 80, "rooms": 3, "floor": 1, "price": 240},
    {"size": 35, "rooms": 1, "floor": 5, "price": 110},
]


def to_xy(rows, feature_keys, label_key):
    X = []
    y = []
    for row in rows:
        X.append([row[k] for k in feature_keys])
        y.append(row[label_key])
    return X, y


X, y = to_xy(flats, ["size", "rooms"], "price")
print(X)
print(y)
=== tests
expr | to_xy() returns features in the requested order | to_xy([{"a": 1, "b": 2, "t": 9}], ["b", "a"], "t") == ([[2, 1]], [9])
expr | to_xy() keeps rows and labels aligned | to_xy([{"a": 1, "t": "x"}, {"a": 5, "t": "y"}], ["a"], "t") == ([[1], [5]], ["x", "y"])
expr | to_xy() handles an empty dataset | to_xy([], ["a"], "t") == ([], [])
output | Prints X and y for the flats | [[50, 2], [80, 3], [35, 1]]\n[150, 240, 110]
