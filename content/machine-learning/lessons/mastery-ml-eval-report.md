---
title: Challenge: Model Evaluation Report
kind: mastery
xp: 25
gems: 5
---
=== theory
A team comparing models wants **one report per model**, with the same metrics in the same order, and a clear rule for picking the winner. On imbalanced problems, a common rule is "**highest F1** wins", because F1 balances precision and recall and isn't fooled by the majority class the way accuracy is.

Here two churn models are compared. Model A has the **higher accuracy**, but look at what it does with the customers who actually leave...

> scikit-learn's `classification_report(y_true, y_pred, output_dict=True)` returns a similar dictionary for every class.
=== task
Write:

1. `evaluation_report(y_true, y_pred)`: returns a dictionary with the keys `"accuracy"`, `"precision"`, `"recall"` and `"f1"` (in that order), each **rounded to 3 decimals**. Precision, recall and F1 are for the positive class `1` and use `0.0` instead of dividing by zero.
2. `print_report(name, report)`: prints the name followed by one line per metric, indented by two spaces, as `  accuracy: 0.8`.
3. `best_model(reports)`: takes a dictionary `{model_name: report}` and returns the name with the highest `"f1"`.

Then print the reports of model A and model B, followed by `best: <name>`:

```
A
  accuracy: 0.8
  precision: 0.0
  recall: 0.0
  f1: 0.0
B
  accuracy: 0.7
  precision: 0.4
  recall: 1.0
  f1: 0.571
best: B
```
=== hint
Count TP, FP and FN with one loop over `zip(y_true, y_pred)`. Compute raw precision and recall, then F1 from the **unrounded** values, and only round when building the dictionary. In `best_model`, `max(reports, key=lambda name: reports[name]["f1"])`.
=== starter
y_true = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
pred_a = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
pred_b = [0, 1, 1, 0, 1, 0, 1, 0, 0, 1]


def evaluation_report(y_true, y_pred):
    pass


def print_report(name, report):
    pass


def best_model(reports):
    pass


# build both reports, print them, then print the best model
=== solution
y_true = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
pred_a = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
pred_b = [0, 1, 1, 0, 1, 0, 1, 0, 0, 1]


def evaluation_report(y_true, y_pred):
    tp = fp = fn = correct = 0
    for t, p in zip(y_true, y_pred):
        if t == p:
            correct += 1
        if t == 1 and p == 1:
            tp += 1
        elif t == 0 and p == 1:
            fp += 1
        elif t == 1 and p == 0:
            fn += 1
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {
        "accuracy": round(correct / len(y_true), 3),
        "precision": round(precision, 3),
        "recall": round(recall, 3),
        "f1": round(f1, 3),
    }


def print_report(name, report):
    print(name)
    for metric, value in report.items():
        print(f"  {metric}: {value}")


def best_model(reports):
    return max(reports, key=lambda name: reports[name]["f1"])


reports = {"A": evaluation_report(y_true, pred_a), "B": evaluation_report(y_true, pred_b)}
for name, report in reports.items():
    print_report(name, report)
print("best:", best_model(reports))
=== tests
expr | evaluation_report() returns the four metrics in order | list(evaluation_report([1, 0], [1, 0]).keys()) == ["accuracy", "precision", "recall", "f1"]
expr | evaluation_report() computes and rounds the metrics | evaluation_report([1, 1, 1, 0, 0], [1, 1, 0, 1, 1]) == {"accuracy": 0.4, "precision": 0.5, "recall": 0.667, "f1": 0.571}
expr | evaluation_report() avoids dividing by zero | evaluation_report([1, 0], [0, 0]) == {"accuracy": 0.5, "precision": 0.0, "recall": 0.0, "f1": 0.0}
expr | best_model() picks the highest F1 | best_model({"x": {"f1": 0.2}, "y": {"f1": 0.9}, "z": {"f1": 0.5}}) == "y"
output | Prints both reports and the winner | A\n  accuracy: 0.8\n  precision: 0.0\n  recall: 0.0\n  f1: 0.0\nB\n  accuracy: 0.7\n  precision: 0.4\n  recall: 1.0\n  f1: 0.571\nbest: B
