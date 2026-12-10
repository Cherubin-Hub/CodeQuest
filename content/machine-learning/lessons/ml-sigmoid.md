---
title: The Sigmoid Function
kind: theory_practice
xp: 10
---
=== theory
Linear regression outputs any number, but for **classification** ("will this customer churn?") we want a **probability** between 0 and 1. **Logistic regression** gets one by passing the linear score through the **sigmoid** function:

```python
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))
```

| z | sigmoid(z) |
|---|-----------|
| -4 | 0.018 |
| 0 | 0.5 |
| 4 | 0.982 |

Big positive scores become probabilities near 1, big negative ones near 0, and a score of exactly 0 means 50/50.

With several features, the score `z` is a **weighted sum** (a dot product) plus the bias:

```python
z = sum(w * x for w, x in zip(weights, features)) + bias
probability = sigmoid(z)
```

> scikit-learn: `LogisticRegression().fit(X, y)`, then `model.predict_proba(X)[:, 1]` gives these probabilities.
=== task
1. Write `sigmoid(z)` using `math.exp`.
2. Write `predict_proba(features, weights, bias)` that returns the sigmoid of the weighted sum plus the bias.
3. Print, rounded to 3 decimals and separated by spaces: `sigmoid(0)`, `sigmoid(2)` and `predict_proba([2, 1], [0.5, -1], 0.5)`.
=== hint
`predict_proba` computes `z = sum(w * x for w, x in zip(weights, features)) + bias` and returns `sigmoid(z)`.
=== starter
import math


def sigmoid(z):
    pass


def predict_proba(features, weights, bias):
    pass


# print the three rounded values
=== solution
import math


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def predict_proba(features, weights, bias):
    z = sum(w * x for w, x in zip(weights, features)) + bias
    return sigmoid(z)


print(round(sigmoid(0), 3), round(sigmoid(2), 3), round(predict_proba([2, 1], [0.5, -1], 0.5), 3))
=== tests
expr | sigmoid(0) is 0.5 | sigmoid(0) == 0.5
expr | sigmoid() squashes scores into 0 to 1 | 0.98 < sigmoid(4) < 0.983 and 0.017 < sigmoid(-4) < 0.02
expr | sigmoid(-z) is 1 - sigmoid(z) | abs(sigmoid(-1.3) - (1 - sigmoid(1.3))) < 1e-12
expr | predict_proba() uses the weighted sum plus bias | abs(predict_proba([1, 2], [1, 1], -3) - 0.5) < 1e-12 and abs(predict_proba([3], [2], -4) - sigmoid(2)) < 1e-12
output | Prints the three values | 0.5 0.881 0.622
