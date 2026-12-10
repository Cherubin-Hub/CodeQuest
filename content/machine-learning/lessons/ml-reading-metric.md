---
title: Reading: The Wrong Metric
kind: theory_practice
xp: 15
---
=== theory
Metric code is short, so people trust it without reading it. Two classic review findings:

1. **Swapped formulas**: precision and recall have the same shape, `TP / (TP + something)`. Check the denominator: **FP** for precision (false alarms), **FN** for recall (misses).
2. **The wrong selection rule**: picking the model with the best **accuracy** on an imbalanced problem rewards a model that ignores the rare class.

When reviewing, test the function on a tiny case you can work out by hand, like `y_true = [1, 1, 0]`, `y_pred = [1, 0, 1]`: TP=1, FP=1, FN=1.

> scikit-learn has `precision_score`, `recall_score` and `f1_score` so you don't hand-roll these, but you still need to choose the right one.
=== task
This fraud-monitoring script compares two models. Fraud is rare and the team's rule is: **the model with the highest F1 wins**. Fix the two bugs:

1. `evaluate` has precision and recall swapped. Make `"precision"` be `TP / (TP + FP)` and `"recall"` be `TP / (TP + FN)` (still `0.0` when a denominator is 0).
2. `best_name` is chosen by accuracy. Choose it by `"f1"` instead.

The output should end with `best: careful`.
=== hint
Swap the two denominators in `evaluate`, and change `"accuracy"` to `"f1"` in the `max(...)` key.
=== starter
# fraud_report.py
y_true = [0, 0, 0, 0, 0, 0, 0, 1, 0, 1]
predictions = {
    "lazy":    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "careful": [0, 1, 0, 0, 0, 1, 0, 1, 0, 1],
}


def evaluate(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    precision = tp / (tp + fn) if tp + fn else 0.0
    recall = tp / (tp + fp) if tp + fp else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"accuracy": correct / len(y_true), "precision": precision, "recall": recall, "f1": f1}


results = {name: evaluate(y_true, pred) for name, pred in predictions.items()}
for name, m in results.items():
    print(f"{name}: acc={m['accuracy']:.2f} p={m['precision']:.2f} r={m['recall']:.2f} f1={m['f1']:.2f}")

best_name = max(results, key=lambda name: results[name]["accuracy"])
print("best:", best_name)
=== solution
# fraud_report.py
y_true = [0, 0, 0, 0, 0, 0, 0, 1, 0, 1]
predictions = {
    "lazy":    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "careful": [0, 1, 0, 0, 0, 1, 0, 1, 0, 1],
}


def evaluate(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"accuracy": correct / len(y_true), "precision": precision, "recall": recall, "f1": f1}


results = {name: evaluate(y_true, pred) for name, pred in predictions.items()}
for name, m in results.items():
    print(f"{name}: acc={m['accuracy']:.2f} p={m['precision']:.2f} r={m['recall']:.2f} f1={m['f1']:.2f}")

best_name = max(results, key=lambda name: results[name]["f1"])
print("best:", best_name)
=== tests
expr | precision is TP / (TP + FP) | evaluate([1, 0, 0, 0], [1, 1, 1, 0])["precision"] == 1 / 3
expr | recall is TP / (TP + FN) | evaluate([1, 1, 1, 1, 0], [1, 0, 0, 0, 0])["recall"] == 0.25
expr | Empty denominators still give 0.0 | evaluate([0, 0], [0, 0])["precision"] == 0.0 and evaluate([0, 0], [1, 0])["recall"] == 0.0
expr | The best model is chosen by F1 | best_name == "careful"
output | Prints the corrected report | lazy: acc=0.80 p=0.00 r=0.00 f1=0.00\ncareful: acc=0.80 p=0.50 r=1.00 f1=0.67\nbest: careful
