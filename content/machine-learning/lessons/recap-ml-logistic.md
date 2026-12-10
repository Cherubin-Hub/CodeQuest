---
title: Recap: Train a Logistic Classifier
kind: mastery
xp: 25
gems: 5
---
=== theory
Now put the pieces together and **train** logistic regression with gradient descent. The gradients of the log loss turn out to be beautifully simple: the same shape as linear regression, with the probability in place of the prediction:

```python
probs = [sigmoid(w * x + b) for x in xs]
errors = [p - y for p, y in zip(probs, ys)]
dw = sum(e * x for e, x in zip(errors, xs)) / n
db = sum(errors) / n
w = w - lr * dw
b = b - lr * db
```

Each epoch nudges `w` and `b` so the probabilities move towards the true labels, and the log loss goes down. After training you predict with a threshold, as in the last lesson.

> scikit-learn hides all of this behind `LogisticRegression().fit(X, y)`; it uses a smarter optimizer and adds regularization by default, but the idea is the same.
=== task
`sigmoid` and `log_loss` are given. Write:

1. `train_logistic(xs, ys, lr, epochs)`: start from `w = 0.0, b = 0.0`, run `epochs` gradient-descent steps as above, and return `(w, b)`.
2. `predict(xs, w, b, threshold=0.5)`: returns `1`/`0` labels for each `x`.

Then train on `hours`/`passed` with `lr=0.5` and `epochs=2000` and print:

```
loss before: 0.693
loss after lower: True
[0, 0, 1, 1]
```

- "loss before" is the log loss of the starting model (every probability is `sigmoid(0)`), rounded to 3 decimals.
- "loss after lower" compares the trained model's log loss with the starting loss.
- The last line is `predict([2, 3, 6, 7], w, b)`.
=== hint
The starting probabilities are `[sigmoid(0 * x + 0) for x in hours]`. After training, compute `[sigmoid(w * x + b) for x in hours]` and pass both lists to `log_loss`.
=== starter
import math

hours = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 0, 1, 1, 1, 1]


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def log_loss(y_true, probs):
    eps = 1e-15
    total = 0
    for y, p in zip(y_true, probs):
        p = min(max(p, eps), 1 - eps)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return total / len(y_true)


def train_logistic(xs, ys, lr, epochs):
    pass


def predict(xs, w, b, threshold=0.5):
    pass


# train, then print the three lines
=== solution
import math

hours = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 0, 1, 1, 1, 1]


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def log_loss(y_true, probs):
    eps = 1e-15
    total = 0
    for y, p in zip(y_true, probs):
        p = min(max(p, eps), 1 - eps)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return total / len(y_true)


def train_logistic(xs, ys, lr, epochs):
    w, b = 0.0, 0.0
    n = len(xs)
    for _ in range(epochs):
        probs = [sigmoid(w * x + b) for x in xs]
        errors = [p - y for p, y in zip(probs, ys)]
        dw = sum(e * x for e, x in zip(errors, xs)) / n
        db = sum(errors) / n
        w = w - lr * dw
        b = b - lr * db
    return w, b


def predict(xs, w, b, threshold=0.5):
    return [1 if sigmoid(w * x + b) >= threshold else 0 for x in xs]


before = log_loss(passed, [sigmoid(0) for x in hours])
w, b = train_logistic(hours, passed, 0.5, 2000)
after = log_loss(passed, [sigmoid(w * x + b) for x in hours])
print("loss before:", round(before, 3))
print("loss after lower:", after < before)
print(predict([2, 3, 6, 7], w, b))
=== tests
expr | train_logistic() with 0 epochs returns the start | train_logistic([1, 2], [0, 1], 0.1, 0) == (0.0, 0.0)
expr | One step follows the log-loss gradient | (lambda w, b: abs(w - 0.05) < 1e-12 and abs(b - 0) < 1e-12)(*train_logistic([-1, 1], [0, 1], 0.1, 1))
expr | train_logistic() learns to separate the classes | (lambda w, b: w > 0 and sigmoid(w * 1 + b) < 0.2 and sigmoid(w * 8 + b) > 0.8)(*train_logistic(hours, passed, 0.5, 2000))
expr | predict() applies the threshold | predict([-1, 0, 1], 1.0, 0.0) == [0, 1, 1] and predict([0, 1], 1.0, 0.0, 0.7) == [0, 1]
output | Prints the training summary | loss before: 0.693\nloss after lower: True\n[0, 0, 1, 1]
