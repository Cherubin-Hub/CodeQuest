---
title: Least Squares: The Best-Fit Line
kind: theory_practice
xp: 15
---
=== theory
For a line with one feature, maths gives us the `w` and `b` with the **lowest possible MSE** directly. This is called **ordinary least squares**, and the formulas use the means of `x` and `y`:

```python
mx = mean(xs)
my = mean(ys)
w = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
b = my - w * mx
```

Read the slope formula as: "how much `x` and `y` move **together**, divided by how much `x` moves on its own". The intercept then makes the line pass through the point `(mx, my)`.

```python
xs = [1, 2, 3]
ys = [2, 4, 6]
# mx = 2, my = 4, w = 4 / 2 = 2.0, b = 4 - 2 * 2 = 0.0
```

> scikit-learn: `model = LinearRegression().fit(X, y)`; the learned values are `model.coef_` (the weights) and `model.intercept_` (the bias).
=== task
1. Write `fit_line(xs, ys)` that returns the tuple `(w, b)` using the least-squares formulas.
2. Fit it on `hours` and `scores`, then print:

```
w=5.5 b=46.5
6 hours -> 79.5
```

Compute the prediction for 6 hours with your `w` and `b`.
=== hint
Compute `mx` and `my` first, then the top sum (`numerator`) and the bottom sum (`denominator`) separately. `w = numerator / denominator`, `b = my - w * mx`.
=== starter
hours = [1, 2, 3, 4, 5]
scores = [52, 57, 64, 68, 74]


def fit_line(xs, ys):
    pass


# fit the line, then print w, b and the prediction for 6 hours
=== solution
hours = [1, 2, 3, 4, 5]
scores = [52, 57, 64, 68, 74]


def fit_line(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    numerator = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    denominator = sum((x - mx) ** 2 for x in xs)
    w = numerator / denominator
    b = my - w * mx
    return w, b


w, b = fit_line(hours, scores)
print(f"w={w} b={b}")
print(f"6 hours -> {w * 6 + b}")
=== tests
expr | fit_line() recovers a perfect line | (lambda w, b: abs(w - 2) < 1e-9 and abs(b - 0) < 1e-9)(*fit_line([1, 2, 3], [2, 4, 6]))
expr | fit_line() finds the intercept | (lambda w, b: abs(w + 0.5) < 1e-9 and abs(b - 10) < 1e-9)(*fit_line([0, 2, 4, 6], [10, 9, 8, 7]))
expr | fit_line() minimises the squared error on noisy data | (lambda w, b: abs(w - 0.6) < 1e-9 and abs(b - 2.2) < 1e-9)(*fit_line([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]))
output | Prints the line and a prediction | w=5.5 b=46.5\n6 hours -> 79.5
