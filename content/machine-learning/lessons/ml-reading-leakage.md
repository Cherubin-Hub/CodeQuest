---
title: Reading: The Too-Good Test Score
kind: theory_practice
xp: 15
---
=== theory
In real teams you spend more time **reading** ML code than writing it, and the worst bugs don't crash: they quietly make results look better than they are.

When you review a pipeline, read it in order and ask at each step: **"what data has this line seen?"** Anything that is *fitted* (a scaler, an encoder, an imputer, a model) must only ever see training rows. A useful sanity check: after scaling with training statistics, test values **can** land outside `0-1` (or beyond a few standard deviations). If they never do, maybe the scaler saw them.

> In scikit-learn the safe pattern is `scaler.fit(X_train)` followed by `scaler.transform(X_test)`; a `Pipeline` enforces it for you.
=== task
A teammate's script scales the `usage` feature and then splits the data, so the scaler sees the test rows.

Fix it without changing the helper functions:

1. Split the **raw** values first: the first 6 values are `train_raw`, the rest are `test_raw`.
2. Fit the scaler on `train_raw` only.
3. Apply it to both, storing the results in `train_X` and `test_X`.

The last line should print `[1.2, 1.6]`.
=== hint
```python
train_raw, test_raw = usage[:6], usage[6:]
lo, hi = min_max_fit(train_raw)
train_X = min_max_apply(train_raw, lo, hi)
test_X = min_max_apply(test_raw, lo, hi)
```
=== starter
# churn_features.py - scales monthly usage before training
usage = [10, 20, 30, 40, 50, 60, 70, 90]


def min_max_fit(values):
    return min(values), max(values)


def min_max_apply(values, lo, hi):
    return [(v - lo) / (hi - lo) for v in values]


# scale everything, then split
lo, hi = min_max_fit(usage)
scaled = min_max_apply(usage, lo, hi)
train_X, test_X = scaled[:6], scaled[6:]

print([round(v, 2) for v in test_X])
=== solution
# churn_features.py - scales monthly usage before training
usage = [10, 20, 30, 40, 50, 60, 70, 90]


def min_max_fit(values):
    return min(values), max(values)


def min_max_apply(values, lo, hi):
    return [(v - lo) / (hi - lo) for v in values]


# split first, then fit the scaler on the training rows only
train_raw, test_raw = usage[:6], usage[6:]
lo, hi = min_max_fit(train_raw)
train_X = min_max_apply(train_raw, lo, hi)
test_X = min_max_apply(test_raw, lo, hi)

print([round(v, 2) for v in test_X])
=== tests
expr | The scaler is fitted on the training rows only | (lo, hi) == (10, 60)
expr | Training values are scaled with training statistics | [round(v, 2) for v in train_X] == [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]
expr | Test values reuse the training statistics | [round(v, 2) for v in test_X] == [1.2, 1.6]
nocode | Never fits the scaler on the full dataset | /min_max_fit\(\s*usage\s*\)/
output | Prints the scaled test values | [1.2, 1.6]
