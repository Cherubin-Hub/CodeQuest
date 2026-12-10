---
title: The Decision Threshold
kind: theory_practice
xp: 10
---
=== theory
A logistic model gives a probability, but in the end you need a decision: approve or reject, flag or ignore. You get one with a **threshold**:

```python
label = 1 if probability >= threshold else 0
```

The default threshold is `0.5`, but it's a **business choice**, not a law of nature:

- In **cancer screening**, missing a sick patient is terrible, so you **lower** the threshold (say `0.3`) and accept more false alarms.
- In **spam filtering**, losing a real email is worse than seeing some spam, so you might **raise** it (say `0.8`).

Lowering the threshold flags more rows as positive; raising it flags fewer. The model stays the same, only the decision rule changes.

> scikit-learn's `model.predict(X)` uses 0.5. For a custom threshold: `(model.predict_proba(X)[:, 1] >= 0.3).astype(int)`.
=== task
1. Write `predict_labels(probs, threshold=0.5)` that returns a list of `1`/`0` labels (`1` when the probability is **greater than or equal to** the threshold).
2. Write `flag_rate(labels)` that returns the fraction of labels that are `1`.
3. For the `risk` probabilities print the labels and the flag rate at threshold `0.5`, then at `0.3`:

```
[0, 1, 0, 1, 0, 0]
0.33
[1, 1, 0, 1, 1, 0]
0.67
```

Round the flag rate to 2 decimals.
=== hint
`[1 if p >= threshold else 0 for p in probs]`, and `sum(labels) / len(labels)` for the rate.
=== starter
risk = [0.35, 0.72, 0.1, 0.5, 0.42, 0.29]


def predict_labels(probs, threshold=0.5):
    pass


def flag_rate(labels):
    pass


# print the labels and flag rate at 0.5, then at 0.3
=== solution
risk = [0.35, 0.72, 0.1, 0.5, 0.42, 0.29]


def predict_labels(probs, threshold=0.5):
    return [1 if p >= threshold else 0 for p in probs]


def flag_rate(labels):
    return sum(labels) / len(labels)


for t in [0.5, 0.3]:
    labels = predict_labels(risk, t)
    print(labels)
    print(round(flag_rate(labels), 2))
=== tests
expr | predict_labels() uses 0.5 by default | predict_labels([0.2, 0.5, 0.9]) == [0, 1, 1]
expr | predict_labels() respects a custom threshold | predict_labels([0.2, 0.5, 0.9], 0.8) == [0, 0, 1] and predict_labels([0.2, 0.5], 0.2) == [1, 1]
expr | flag_rate() is the fraction of positives | flag_rate([1, 0, 0, 1]) == 0.5 and flag_rate([0, 0]) == 0
output | Prints labels and rates for both thresholds | [0, 1, 0, 1, 0, 0]\n0.33\n[1, 1, 0, 1, 1, 0]\n0.67
