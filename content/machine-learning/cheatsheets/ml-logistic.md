## Logistic Regression
- `sigmoid(z) = 1 / (1 + math.exp(-z))` turns a score into a probability; `sigmoid(0) == 0.5`.
- Score: `z = sum(w * x for w, x in zip(weights, features)) + bias`.
- **Log loss**: `-(y * log(p) + (1 - y) * log(1 - p))`, averaged; clip `p` into `[1e-15, 1 - 1e-15]`.
- Confident wrong answers are punished hardest.
- Training gradients: `dw = mean((p - y) * x)`, `db = mean(p - y)`.
- **Threshold**: `1 if p >= t else 0`; a lower `t` flags more positives (more recall, less precision).
- scikit-learn: `LogisticRegression()`, `predict_proba(X)[:, 1]`, `log_loss`.
