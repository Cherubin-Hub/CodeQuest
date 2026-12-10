---
title: Why Accuracy Misleads
kind: theory_practice
xp: 15
---
=== theory
Imagine a dataset of 1,000 card payments where only 10 are fraud. A "model" that **always says "not fraud"** is right 990 times out of 1,000: **99% accuracy**, while catching **zero** fraud. Useless, yet the headline number looks amazing.

This is the **imbalanced data** trap. When one class is rare, accuracy mostly measures how common the majority class is. Better choices:

- **Recall** of the rare class: how many frauds did we catch?
- **Precision** and **F1**.
- **Balanced accuracy**: the average of the recall on each class, `(recall_of_1 + recall_of_0) / 2`. Always guessing one class scores exactly 0.5, however imbalanced the data is.

The recall of class 0 (also called **specificity**) is `TN / (TN + FP)`.

Always check the **class counts** first, and compare your model with the **majority-class baseline**.

> scikit-learn: `balanced_accuracy_score(y_true, y_pred)`; `classification_report(y_true, y_pred)` prints precision, recall and F1 for every class.
=== task
`confusion_counts` and `accuracy` are given.

1. Build `always_zero`: a list with one `0` per label in `y_true` (a model that never flags fraud).
2. Write `balanced_accuracy(y_true, y_pred)` = the average of `TP / (TP + FN)` and `TN / (TN + FP)`. Use `0.0` for a recall whose denominator is 0.
3. Print, for `always_zero` and then for `model_pred`, the accuracy and balanced accuracy rounded to 2 decimals:

```
always zero: 0.95 0.5
model: 0.9 0.95
```
=== hint
`always_zero = [0] * len(y_true)` or `[0 for _ in y_true]`. Inside `balanced_accuracy`, compute the two recalls separately, guarding each denominator, then average them.
=== starter
# 20 payments: 1 = fraud
y_true = [0] * 19 + [1]
model_pred = [0] * 17 + [1, 1] + [1]


def confusion_counts(y_true, y_pred):
    counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        key = ("t" if t == p else "f") + ("p" if p == 1 else "n")
        counts[key] += 1
    return counts


def accuracy(y_true, y_pred):
    return sum(1 for t, p in zip(y_true, y_pred) if t == p) / len(y_true)


always_zero = []


def balanced_accuracy(y_true, y_pred):
    pass


# print both lines
=== solution
# 20 payments: 1 = fraud
y_true = [0] * 19 + [1]
model_pred = [0] * 17 + [1, 1] + [1]


def confusion_counts(y_true, y_pred):
    counts = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        key = ("t" if t == p else "f") + ("p" if p == 1 else "n")
        counts[key] += 1
    return counts


def accuracy(y_true, y_pred):
    return sum(1 for t, p in zip(y_true, y_pred) if t == p) / len(y_true)


always_zero = [0] * len(y_true)


def balanced_accuracy(y_true, y_pred):
    c = confusion_counts(y_true, y_pred)
    pos = c["tp"] + c["fn"]
    neg = c["tn"] + c["fp"]
    recall_1 = c["tp"] / pos if pos else 0.0
    recall_0 = c["tn"] / neg if neg else 0.0
    return (recall_1 + recall_0) / 2


print("always zero:", round(accuracy(y_true, always_zero), 2), round(balanced_accuracy(y_true, always_zero), 2))
print("model:", round(accuracy(y_true, model_pred), 2), round(balanced_accuracy(y_true, model_pred), 2))
=== tests
expr | always_zero predicts 0 for every payment | always_zero == [0] * 20
expr | balanced_accuracy() averages the two recalls | abs(balanced_accuracy([1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 1]) - (0.5 + 0.75) / 2) < 1e-9
expr | Always predicting one class scores 0.5 | balanced_accuracy([0, 0, 0, 1], [0, 0, 0, 0]) == 0.5 and balanced_accuracy([0, 1, 1], [1, 1, 1]) == 0.5
expr | A missing class counts as 0.0 recall | balanced_accuracy([0, 0], [0, 0]) == 0.5
output | Prints accuracy and balanced accuracy for both models | always zero: 0.95 0.5\nmodel: 0.9 0.95
