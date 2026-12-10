---
title: Log Loss
kind: theory_practice
xp: 15
---
=== theory
MSE is a poor loss for probabilities. Classification uses **log loss** (also called **binary cross-entropy**). For one example with true label `y` (0 or 1) and predicted probability `p` of class 1:

```python
loss = -(y * math.log(p) + (1 - y) * math.log(1 - p))
```

Only one half matters each time:

- if `y == 1`, the loss is `-log(p)`: small when `p` is near 1, huge when `p` is near 0,
- if `y == 0`, the loss is `-log(1 - p)`.

So log loss gently rewards confident correct answers and **heavily punishes confident wrong ones**. The loss of a dataset is the mean over its examples.

`math.log(0)` crashes, so we first **clip** each probability into `[eps, 1 - eps]` with a tiny `eps` like `1e-15`:

```python
p = min(max(p, eps), 1 - eps)
```

> scikit-learn: `log_loss(y_true, probs)` from `sklearn.metrics`.
=== task
1. Write `log_loss(y_true, probs)` that clips every probability with `eps = 1e-15` and returns the mean log loss.
2. Print the log loss of the `careful` and the `overconfident` predictions, each rounded to 3 decimals, on two lines as `careful: ...` and `overconfident: ...`.
=== hint
Loop with `for y, p in zip(y_true, probs):`, clip `p`, add the loss of that example to a total, and return `total / len(y_true)`.
=== starter
import math

y_true = [1, 0, 1, 1]
careful = [0.8, 0.3, 0.7, 0.6]
overconfident = [0.99, 0.01, 0.99, 0.0]


def log_loss(y_true, probs):
    pass


# print both losses rounded to 3 decimals
=== solution
import math

y_true = [1, 0, 1, 1]
careful = [0.8, 0.3, 0.7, 0.6]
overconfident = [0.99, 0.01, 0.99, 0.0]


def log_loss(y_true, probs):
    eps = 1e-15
    total = 0
    for y, p in zip(y_true, probs):
        p = min(max(p, eps), 1 - eps)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return total / len(y_true)


print("careful:", round(log_loss(y_true, careful), 3))
print("overconfident:", round(log_loss(y_true, overconfident), 3))
=== tests
expr | log_loss() of a 0.5 guess is log(2) | abs(log_loss([1, 0], [0.5, 0.5]) - math.log(2)) < 1e-9
expr | log_loss() handles both labels | abs(log_loss([1, 0], [0.9, 0.2]) - (-(math.log(0.9) + math.log(0.8)) / 2)) < 1e-9
expr | log_loss() clips probabilities instead of crashing | 34 < log_loss([1], [0.0]) < 35 and log_loss([0], [0.0]) < 1e-9
output | Prints both losses | careful: 0.362\noverconfident: 8.642
