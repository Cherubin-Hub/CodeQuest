---
title: Challenge: House Price Model vs Baseline
kind: mastery
xp: 25
gems: 5
---
=== theory
A model is only useful if it beats the dumbest sensible guess. For regression the classic **baseline** predicts the **mean training price** for every house.

We compare them on the **test set** with the **root mean squared error (RMSE)**, the square root of the MSE. RMSE is in the same units as the label, so "RMSE 8.5" reads as "typically off by about 8.5 thousand".

```python
rmse = mse(y_true, y_pred) ** 0.5
```

The workflow is the one you'll use for every model:

1. fit on the training set,
2. predict the test set,
3. score the predictions and compare with the baseline.

> scikit-learn: `root_mean_squared_error(y_test, model.predict(X_test))`, and `DummyRegressor()` for the baseline.
=== task
Write:

1. `fit_line(xs, ys)`: least squares, returns `(w, b)`.
2. `predict_all(xs, w, b)`: list of `w * x + b`.
3. `rmse(y_true, y_pred)`: square root of the mean squared error.

Then, using **only the training data** to fit, print (values rounded to 2 decimals):

```
model RMSE: 4.17
baseline RMSE: 52.4
75 m2 -> 217.73
```

The baseline predicts the mean of `train_prices` for every test house.
=== hint
`baseline_preds = [mean_price] * len(test_prices)` where `mean_price = sum(train_prices) / len(train_prices)`. Use `round(value, 2)` in an f-string or `print`.
=== starter
train_sizes = [50, 60, 80, 100, 120]
train_prices = [150, 175, 230, 290, 340]
test_sizes = [70, 90, 110]
test_prices = [205, 255, 320]


def fit_line(xs, ys):
    pass


def predict_all(xs, w, b):
    pass


def rmse(y_true, y_pred):
    pass


# fit on train, compare the model and the baseline on test, predict 75 m2
=== solution
train_sizes = [50, 60, 80, 100, 120]
train_prices = [150, 175, 230, 290, 340]
test_sizes = [70, 90, 110]
test_prices = [205, 255, 320]


def fit_line(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    w = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return w, my - w * mx


def predict_all(xs, w, b):
    return [w * x + b for x in xs]


def rmse(y_true, y_pred):
    return (sum((t - p) ** 2 for t, p in zip(y_true, y_pred)) / len(y_true)) ** 0.5


w, b = fit_line(train_sizes, train_prices)
model_rmse = rmse(test_prices, predict_all(test_sizes, w, b))
mean_price = sum(train_prices) / len(train_prices)
baseline_rmse = rmse(test_prices, [mean_price] * len(test_prices))
print("model RMSE:", round(model_rmse, 2))
print("baseline RMSE:", round(baseline_rmse, 2))
print("75 m2 ->", round(w * 75 + b, 2))
=== tests
expr | fit_line() returns the least-squares line | (lambda w, b: abs(w - 0.6) < 1e-9 and abs(b - 2.2) < 1e-9)(*fit_line([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]))
expr | predict_all() predicts every x | predict_all([0, 10], 2, 5) == [5, 25]
expr | rmse() is the square root of the MSE | abs(rmse([0, 0], [3, -3]) - 3) < 1e-9 and rmse([1, 2], [1, 2]) == 0
output | Prints the comparison and a prediction | model RMSE: 4.17\nbaseline RMSE: 52.4\n75 m2 -> 217.73
