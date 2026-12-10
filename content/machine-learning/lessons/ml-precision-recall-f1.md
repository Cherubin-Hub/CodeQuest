---
title: Precision, Recall, and F1
kind: theory_practice
xp: 15
---
=== theory
From the confusion counts come the scores that really describe a classifier:

- **Precision** = `TP / (TP + FP)`: of everything the model **flagged**, how much was really positive? Low precision means many false alarms.
- **Recall** = `TP / (TP + FN)`: of all the **real** positives, how many did the model catch? Low recall means many misses.
- **F1** = `2 * precision * recall / (precision + recall)`: the **harmonic mean** of the two. It's only high when **both** are high.

```python
# tp=3, fp=1, fn=2
precision = 3 / 4     # 0.75
recall = 3 / 5        # 0.6
f1 = 2 * 0.75 * 0.6 / (0.75 + 0.6)   # 0.667
```

There's a tug of war: lowering the decision threshold usually raises recall and lowers precision.

A model that never predicts positive has `TP + FP == 0`, so precision would divide by zero. The convention (also scikit-learn's default) is to return `0.0` in that case. The same goes for recall and F1.

> scikit-learn: `precision_score`, `recall_score` and `f1_score` in `sklearn.metrics`.
=== task
`confusion_counts` is given. Write:

1. `precision(y_true, y_pred)`
2. `recall(y_true, y_pred)`
3. `f1(y_true, y_pred)`

Each returns `0.0` instead of dividing by zero. Then print the three scores for the given labels, rounded to 3 decimals and separated by spaces.
=== hint
Start each function with `c = confusion_counts(y_true, y_pred)`. In `f1`, compute `p` and `r` with your other two functions, and return `0.0` if `p + r == 0`.
=== starter
y_true = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0]
y_pred = [1, 1, 1, 0, 0, 1, 0, 0, 0, 0]


def confusion_counts(y_true, y_pred):
    counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        key = ("t" if t == p else "f") + ("p" if p == 1 else "n")
        counts[key] += 1
    return counts


def precision(y_true, y_pred):
    pass


def recall(y_true, y_pred):
    pass


def f1(y_true, y_pred):
    pass


# print precision, recall and f1 rounded to 3 decimals
=== solution
y_true = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0]
y_pred = [1, 1, 1, 0, 0, 1, 0, 0, 0, 0]


def confusion_counts(y_true, y_pred):
    counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        key = ("t" if t == p else "f") + ("p" if p == 1 else "n")
        counts[key] += 1
    return counts


def precision(y_true, y_pred):
    c = confusion_counts(y_true, y_pred)
    if c["tp"] + c["fp"] == 0:
        return 0.0
    return c["tp"] / (c["tp"] + c["fp"])


def recall(y_true, y_pred):
    c = confusion_counts(y_true, y_pred)
    if c["tp"] + c["fn"] == 0:
        return 0.0
    return c["tp"] / (c["tp"] + c["fn"])


def f1(y_true, y_pred):
    p = precision(y_true, y_pred)
    r = recall(y_true, y_pred)
    if p + r == 0:
        return 0.0
    return 2 * p * r / (p + r)


print(round(precision(y_true, y_pred), 3), round(recall(y_true, y_pred), 3), round(f1(y_true, y_pred), 3))
=== tests
expr | precision() is TP / (TP + FP) | precision([1, 0, 0, 1], [1, 1, 1, 1]) == 0.5
expr | recall() is TP / (TP + FN) | recall([1, 1, 1, 1, 0], [1, 0, 0, 0, 1]) == 0.25
expr | f1() is the harmonic mean | abs(f1([1, 1, 0], [1, 0, 1]) - 0.5) < 1e-9 and abs(f1([1, 1, 1, 0, 0], [1, 1, 0, 1, 1]) - 4 / 7) < 1e-9
expr | All three return 0.0 instead of dividing by zero | precision([1, 0], [0, 0]) == 0.0 and recall([0, 0], [1, 0]) == 0.0 and f1([1, 0], [0, 0]) == 0.0
output | Prints the three scores | 0.75 0.6 0.667
