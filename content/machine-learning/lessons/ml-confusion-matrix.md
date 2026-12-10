---
title: Accuracy and the Confusion Matrix
kind: theory_practice
xp: 10
---
=== theory
The first score everyone reaches for is **accuracy**: the fraction of predictions that are right.

```python
correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
accuracy = correct / len(y_true)
```

Accuracy hides **which** mistakes the model makes. For a yes/no problem (label `1` = positive, `0` = negative) there are four possible outcomes, counted in the **confusion matrix**:

| | predicted 1 | predicted 0 |
|---|---|---|
| **actually 1** | TP (true positive) | FN (false negative, a miss) |
| **actually 0** | FP (false positive, a false alarm) | TN (true negative) |

A fraud detector with many FNs lets fraud slip through; one with many FPs annoys honest customers. Same accuracy, very different problems.

> scikit-learn: `accuracy_score(y_true, y_pred)` and `confusion_matrix(y_true, y_pred)`, which returns `[[TN, FP], [FN, TP]]` for labels 0 and 1.
=== task
1. Write `accuracy(y_true, y_pred)`.
2. Write `confusion_counts(y_true, y_pred)` that returns a dictionary with the keys `"tp"`, `"fp"`, `"fn"` and `"tn"` (always all four, even when a count is 0).
3. Print the accuracy and the counts for the given labels:

```
accuracy: 0.75
{'tp': 3, 'fp': 1, 'fn': 1, 'tn': 3}
```
=== hint
Start with `counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}` and loop over `zip(y_true, y_pred)`. `t == 1 and p == 1` is a TP, `t == 0 and p == 1` is an FP, and so on.
=== starter
y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0]


def accuracy(y_true, y_pred):
    pass


def confusion_counts(y_true, y_pred):
    pass


# print the accuracy and the confusion counts
=== solution
y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0]


def accuracy(y_true, y_pred):
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    return correct / len(y_true)


def confusion_counts(y_true, y_pred):
    counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        if t == 1 and p == 1:
            counts["tp"] += 1
        elif t == 0 and p == 1:
            counts["fp"] += 1
        elif t == 1 and p == 0:
            counts["fn"] += 1
        else:
            counts["tn"] += 1
    return counts


print("accuracy:", accuracy(y_true, y_pred))
print(confusion_counts(y_true, y_pred))
=== tests
expr | accuracy() is the fraction of correct predictions | accuracy([1, 1, 0, 0], [1, 0, 0, 1]) == 0.5 and accuracy([0], [0]) == 1.0
expr | confusion_counts() counts all four outcomes | confusion_counts([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]) == {"tp": 2, "fp": 1, "fn": 1, "tn": 1}
expr | confusion_counts() always has all four keys | confusion_counts([0, 0], [0, 0]) == {"tp": 0, "fp": 0, "fn": 0, "tn": 2}
output | Prints the accuracy and the counts | accuracy: 0.75\n{'tp': 3, 'fp': 1, 'fn': 1, 'tn': 3}
