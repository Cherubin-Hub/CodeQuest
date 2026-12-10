## Linear Regression
- Prediction: `w * x + b` (weight/slope and bias/intercept).
- **MSE** = mean of squared errors; **RMSE** = `mse ** 0.5`, in the label's units.
- Least squares: `w = sum((x - mx) * (y - my)) / sum((x - mx) ** 2)`, `b = my - w * mx`.
- Gradient descent with `e = pred - y`: `dw = 2 / n * sum(e * x)`, `db = 2 / n * sum(e)`, then `w -= lr * dw`, `b -= lr * db`.
- Learning rate too small = slow; too large = the loss explodes.
- Always compare with the mean baseline on the test set.
- scikit-learn: `LinearRegression().fit(X, y)` with `coef_` and `intercept_`; `mean_squared_error`.
