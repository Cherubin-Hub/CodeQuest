---
title: Decision Stumps
kind: theory_practice
xp: 15
---
=== theory
A **decision stump** is a decision tree with just **one** question: "is `x <= threshold`?". Rows that answer yes go left, the rest go right, and each side predicts its **majority label**.

Training a stump means searching for the best threshold:

1. Try every distinct value of `x` as a threshold.
2. Split the labels into `left` (`x <= t`) and `right` (`x > t`).
3. Score the split with the weighted Gini, and keep the lowest.

```python
for t in sorted(set(xs)):
    left = [y for x, y in zip(xs, ys) if x <= t]
    right = [y for x, y in zip(xs, ys) if x > t]
    score = weighted_gini(left, right)
```

A full decision tree just repeats this **recursively** on each side, over every feature, until the groups are pure or a depth limit is reached. Deep trees overfit easily, which is why we limit `max_depth`, and why **random forests** average many trees.

> scikit-learn: `DecisionTreeClassifier(max_depth=1)` is a stump.
=== task
`gini` and `weighted_gini` are given.

1. Write `best_split(xs, ys)` that returns `(threshold, score)` for the lowest weighted Gini. Try thresholds in increasing order and only replace the best when a score is **strictly lower**, so ties keep the smaller threshold.
2. Write `fit_stump(xs, ys)` that returns `(threshold, left_label, right_label)`, where each label is the majority label on that side (`Counter(...).most_common(1)[0][0]`).
3. Write `predict_stump(x, stump)`.
4. Fit a stump on `ages`/`bought`, then print the stump and the predictions for ages `25` and `52` separated by a space:

```
(33, 'no', 'yes')
no yes
```
=== hint
Start `best = None` and replace it when `best is None or score < best[1]`. In `fit_stump`, rebuild `left` and `right` for the best threshold before taking their majority labels.
=== starter
from collections import Counter

ages = [22, 25, 30, 33, 41, 47, 52, 60]
bought = ["no", "no", "no", "no", "yes", "yes", "no", "yes"]


def gini(labels):
    if not labels:
        return 0.0
    n = len(labels)
    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())


def weighted_gini(left, right):
    n = len(left) + len(right)
    return (len(left) * gini(left) + len(right) * gini(right)) / n


def best_split(xs, ys):
    pass


def fit_stump(xs, ys):
    pass


def predict_stump(x, stump):
    pass


# fit the stump, print it and the predictions for 25 and 52
=== solution
from collections import Counter

ages = [22, 25, 30, 33, 41, 47, 52, 60]
bought = ["no", "no", "no", "no", "yes", "yes", "no", "yes"]


def gini(labels):
    if not labels:
        return 0.0
    n = len(labels)
    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())


def weighted_gini(left, right):
    n = len(left) + len(right)
    return (len(left) * gini(left) + len(right) * gini(right)) / n


def best_split(xs, ys):
    best = None
    for t in sorted(set(xs)):
        left = [y for x, y in zip(xs, ys) if x <= t]
        right = [y for x, y in zip(xs, ys) if x > t]
        score = weighted_gini(left, right)
        if best is None or score < best[1]:
            best = (t, score)
    return best


def fit_stump(xs, ys):
    t, _ = best_split(xs, ys)
    left = [y for x, y in zip(xs, ys) if x <= t]
    right = [y for x, y in zip(xs, ys) if x > t]
    return (t, Counter(left).most_common(1)[0][0], Counter(right).most_common(1)[0][0])


def predict_stump(x, stump):
    t, left_label, right_label = stump
    return left_label if x <= t else right_label


stump = fit_stump(ages, bought)
print(stump)
print(predict_stump(25, stump), predict_stump(52, stump))
=== tests
expr | best_split() finds a perfect split | best_split([1, 2, 3, 4], [0, 0, 1, 1]) == (2, 0.0)
expr | best_split() returns the lowest weighted Gini | (lambda t, s: t == 3 and abs(s - 0.2) < 1e-9)(*best_split([1, 2, 3, 4, 5], ["a", "a", "a", "b", "a"]))
expr | best_split() keeps the smaller threshold on ties | best_split([1, 2, 3, 4], [0, 1, 1, 0])[0] == 1
expr | fit_stump() stores the majority label of each side | fit_stump([1, 2, 3, 4, 5, 6], ["x", "x", "x", "y", "y", "y"]) == (3, "x", "y")
expr | predict_stump() follows the threshold | predict_stump(5, (5, "L", "R")) == "L" and predict_stump(6, (5, "L", "R")) == "R"
output | Prints the stump and two predictions | (33, 'no', 'yes')\nno yes
