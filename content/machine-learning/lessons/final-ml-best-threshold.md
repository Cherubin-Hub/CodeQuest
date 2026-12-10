---
title: Final Challenge: Tuning the Decision Threshold
kind: mastery
xp: 25
gems: 5
---
=== theory
A churn model outputs a probability for each customer, and the retention team calls everyone above the threshold. The default `0.5` is rarely the best choice. A standard approach is to **scan candidate thresholds** on validation data and keep the one that maximises the metric you care about, here **F1**.

```python
for t in [0.2, 0.3, 0.4, 0.5]:
    preds = [1 if p >= t else 0 for p in probs]
    # score preds against y_true ...
```

Do this on a **validation** set (or with cross-validation), never on the final test set, or the threshold itself becomes a form of leakage.

> scikit-learn: `precision_recall_curve(y_true, probs)` gives precision and recall at every threshold, and `TunedThresholdClassifierCV` automates the search.
=== task
Write:

1. `f1_at(y_true, probs, threshold)`: turn `probs` into labels (`1` if `p >= threshold`) and return the F1 score (`0.0` when undefined).
2. `best_threshold(y_true, probs, candidates)`: returns `(threshold, f1)` with the highest F1. Check candidates in the given order and only switch on a **strictly** higher F1 (ties keep the earlier threshold).

Then print one line per candidate as `t=0.2 f1=0.62` (F1 rounded to 2 decimals), and finally the best:

```
t=0.2 f1=0.62
t=0.3 f1=0.73
t=0.4 f1=0.89
t=0.5 f1=0.57
t=0.6 f1=0.67
best: 0.4
```
=== hint
Inside `f1_at`, count TP, FP and FN in one loop. F1 can also be written as `2 * tp / (2 * tp + fp + fn)`, which is `0` only when there are no positives at all. Start `best = None` in `best_threshold`.
=== starter
y_true = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]
probs = [0.9, 0.35, 0.45, 0.62, 0.3, 0.25, 0.41, 0.55, 0.1, 0.22]
candidates = [0.2, 0.3, 0.4, 0.5, 0.6]


def f1_at(y_true, probs, threshold):
    pass


def best_threshold(y_true, probs, candidates):
    pass


# print the F1 of every candidate and the best threshold
=== solution
y_true = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0]
probs = [0.9, 0.35, 0.45, 0.62, 0.3, 0.25, 0.41, 0.55, 0.1, 0.22]
candidates = [0.2, 0.3, 0.4, 0.5, 0.6]


def f1_at(y_true, probs, threshold):
    tp = fp = fn = 0
    for t, p in zip(y_true, probs):
        pred = 1 if p >= threshold else 0
        if pred == 1 and t == 1:
            tp += 1
        elif pred == 1 and t == 0:
            fp += 1
        elif pred == 0 and t == 1:
            fn += 1
    if tp == 0:
        return 0.0
    return 2 * tp / (2 * tp + fp + fn)


def best_threshold(y_true, probs, candidates):
    best = None
    for t in candidates:
        score = f1_at(y_true, probs, t)
        if best is None or score > best[1]:
            best = (t, score)
    return best


for t in candidates:
    print(f"t={t} f1={round(f1_at(y_true, probs, t), 2)}")
print("best:", best_threshold(y_true, probs, candidates)[0])
=== tests
expr | f1_at() applies the threshold before scoring | f1_at([1, 0, 1], [0.8, 0.6, 0.4], 0.5) == 0.5 and f1_at([1, 0, 1], [0.8, 0.6, 0.4], 0.3) == 0.8
expr | f1_at() includes probabilities equal to the threshold | f1_at([1], [0.5], 0.5) == 1.0
expr | f1_at() is 0.0 with no true positives | f1_at([1, 0], [0.1, 0.9], 0.5) == 0.0 and f1_at([0, 0], [0.1, 0.2], 0.5) == 0.0
expr | best_threshold() returns the best threshold and score | best_threshold([1, 0, 1], [0.8, 0.6, 0.4], [0.3, 0.5, 0.7]) == (0.3, 0.8)
expr | best_threshold() keeps the earlier threshold on ties | best_threshold([1, 0], [0.9, 0.1], [0.5, 0.6])[0] == 0.5
output | Prints the threshold scan | t=0.2 f1=0.62\nt=0.3 f1=0.73\nt=0.4 f1=0.89\nt=0.5 f1=0.57\nt=0.6 f1=0.67\nbest: 0.4
