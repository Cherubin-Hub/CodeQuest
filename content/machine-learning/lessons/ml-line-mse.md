---
title: Lines and Mean Squared Error
kind: theory_practice
xp: 10
---
=== theory
**Linear regression** predicts a number with a straight line:

```python
prediction = w * x + b
```

- `w` (the **weight** or slope) says how much the prediction grows when `x` grows by 1.
- `b` (the **bias** or intercept) is the prediction when `x` is 0.

Training means finding the `w` and `b` that fit the data best. But what's "best"? We need a single number that says how wrong a line is: a **loss**. The classic one is the **mean squared error (MSE)**:

```python
errors = [true - pred for true, pred in zip(y_true, y_pred)]
mse = sum(e ** 2 for e in errors) / len(errors)
```

Squaring makes every error positive and punishes big misses much more than small ones. A perfect line has an MSE of 0. Lower is better.

> scikit-learn: `mean_squared_error(y_true, y_pred)` from `sklearn.metrics`.
=== task
1. Write `predict_line(xs, w, b)` that returns the list of predictions `w * x + b` for every `x` in `xs`.
2. Write `mse(y_true, y_pred)`.
3. Score line A (`w=2, b=1`) and line B (`w=3, b=0`) on the data and print:

```
A: 0.25
B: 2.25
best: A
```

Pick the best line with an `if`, not by hand.
=== hint
`predict_line` is `[w * x + b for x in xs]`. Store `mse_a = mse(ys, predict_line(xs, 2, 1))`, do the same for B, then print `"best: A" if mse_a < mse_b else "best: B"`.
=== starter
xs = [1, 2, 3, 4]
ys = [3, 5, 7, 10]


def predict_line(xs, w, b):
    pass


def mse(y_true, y_pred):
    pass


# score line A (w=2, b=1) and line B (w=3, b=0), then print the best
=== solution
xs = [1, 2, 3, 4]
ys = [3, 5, 7, 10]


def predict_line(xs, w, b):
    return [w * x + b for x in xs]


def mse(y_true, y_pred):
    return sum((t - p) ** 2 for t, p in zip(y_true, y_pred)) / len(y_true)


mse_a = mse(ys, predict_line(xs, 2, 1))
mse_b = mse(ys, predict_line(xs, 3, 0))
print("A:", mse_a)
print("B:", mse_b)
print("best: A" if mse_a < mse_b else "best: B")
=== tests
expr | predict_line() applies w * x + b | predict_line([0, 1, 2], 3, -1) == [-1, 2, 5]
expr | mse() is 0 for perfect predictions | mse([1, 2, 3], [1, 2, 3]) == 0
expr | mse() averages the squared errors | mse([1, 2, 3], [2, 2, 6]) == 10 / 3 and mse([0, 0], [-2, 2]) == 4
output | Prints both scores and the winner | A: 0.25\nB: 2.25\nbest: A
nocode | Picks the winner with code | /print\(\s*["']best:\s*A["']\s*\)/
