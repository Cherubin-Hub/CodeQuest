---
title: Challenge: Prepare a Messy Dataset
kind: mastery
xp: 25
gems: 5
---
=== theory
Real data is messy. Sensors fail, forms get skipped, and you end up with **missing values**, which we represent with `None`. Most models can't do maths with `None`, so the simplest fix is to **drop** incomplete rows (later you'll meet smarter fixes, like filling with the mean, called **imputation**).

A typical preparation pipeline is:

1. drop rows with missing values,
2. split rows into **train** and **test**,
3. turn each set into `X` and `y`.

Splitting **rows** (dicts) before converting keeps each row's features and label together, so they can't get out of step.

> pandas: `df = df.dropna()`, then `train_test_split(...)`, then `df[features]` and `df[label]`.
=== task
The `readings` dataset has some `None` values. Write:

1. `drop_missing(rows)`: returns a **new list** with only the rows where **no** value is `None`.
2. `to_xy(rows, feature_keys, label_key)`: as before, returns `(X, y)`.
3. `train_test_split(rows, test_ratio, seed)`: as before (copy, `random.Random(seed).shuffle`, first `int(len * ratio)` rows are the test set), returns `(train, test)`.

Then run the pipeline on `readings` with features `["temp", "humidity"]`, label `"rain"`, `test_ratio=0.25`, `seed=3`, and print:

```
dropped: 2
train: 6 test: 2
```
=== hint
A row is complete when `None not in row.values()`. Count the dropped rows as `len(readings) - len(clean)`. After splitting, call `to_xy` on both `train_rows` and `test_rows`.
=== starter
import random

readings = [
    {"temp": 21, "humidity": 80, "rain": 1},
    {"temp": 25, "humidity": None, "rain": 0},
    {"temp": 18, "humidity": 90, "rain": 1},
    {"temp": 30, "humidity": 40, "rain": 0},
    {"temp": None, "humidity": 70, "rain": 1},
    {"temp": 27, "humidity": 45, "rain": 0},
    {"temp": 19, "humidity": 85, "rain": 1},
    {"temp": 29, "humidity": 50, "rain": 0},
    {"temp": 22, "humidity": 75, "rain": 1},
    {"temp": 31, "humidity": 35, "rain": 0},
]


def drop_missing(rows):
    pass


def to_xy(rows, feature_keys, label_key):
    pass


def train_test_split(rows, test_ratio, seed):
    pass


# run the pipeline and print the two summary lines
=== solution
import random

readings = [
    {"temp": 21, "humidity": 80, "rain": 1},
    {"temp": 25, "humidity": None, "rain": 0},
    {"temp": 18, "humidity": 90, "rain": 1},
    {"temp": 30, "humidity": 40, "rain": 0},
    {"temp": None, "humidity": 70, "rain": 1},
    {"temp": 27, "humidity": 45, "rain": 0},
    {"temp": 19, "humidity": 85, "rain": 1},
    {"temp": 29, "humidity": 50, "rain": 0},
    {"temp": 22, "humidity": 75, "rain": 1},
    {"temp": 31, "humidity": 35, "rain": 0},
]


def drop_missing(rows):
    return [row for row in rows if None not in row.values()]


def to_xy(rows, feature_keys, label_key):
    X = [[row[k] for k in feature_keys] for row in rows]
    y = [row[label_key] for row in rows]
    return X, y


def train_test_split(rows, test_ratio, seed):
    shuffled = rows[:]
    random.Random(seed).shuffle(shuffled)
    n_test = int(len(rows) * test_ratio)
    return shuffled[n_test:], shuffled[:n_test]


clean = drop_missing(readings)
train_rows, test_rows = train_test_split(clean, 0.25, 3)
X_train, y_train = to_xy(train_rows, ["temp", "humidity"], "rain")
X_test, y_test = to_xy(test_rows, ["temp", "humidity"], "rain")
print("dropped:", len(readings) - len(clean))
print("train:", len(X_train), "test:", len(X_test))
=== tests
expr | drop_missing() removes rows containing None | drop_missing([{"a": 1}, {"a": None}, {"a": 0, "b": None}, {"a": 0}]) == [{"a": 1}, {"a": 0}]
expr | drop_missing() keeps zeros and empty strings | drop_missing([{"a": 0, "b": ""}]) == [{"a": 0, "b": ""}]
expr | drop_missing() returns a new list | (lambda d: drop_missing(d) is not d)([{"a": 1}])
expr | to_xy() splits features and labels | to_xy([{"a": 1, "b": 2, "t": 0}], ["a", "b"], "t") == ([[1, 2]], [0])
expr | train_test_split() splits a shuffled copy | (lambda tr, te: len(te) == 3 and sorted(tr + te) == list(range(12)) and te == (lambda s: (random.Random(4).shuffle(s), s[:3])[1])(list(range(12))))(*train_test_split(list(range(12)), 0.25, 4))
expr | Training features and labels stay aligned | all(([r["temp"], r["humidity"]], r["rain"]) in zip(X_train, y_train) for r in train_rows)
output | Prints the summary | dropped: 2\ntrain: 6 test: 2
