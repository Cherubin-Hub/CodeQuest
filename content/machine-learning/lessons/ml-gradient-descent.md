---
title: Gradient Descent
kind: theory_practice
xp: 15
---
=== theory
The least-squares formula only works for simple models. Most of ML (logistic regression, neural networks) trains with **gradient descent** instead: start with a guess, then repeatedly nudge the parameters **downhill** on the loss.

The **gradient** tells us which way is uphill. For the MSE of a line, the gradients are:

```python
n = len(xs)
errors = [(w * x + b) - y for x, y in zip(xs, ys)]   # prediction - truth
dw = 2 / n * sum(e * x for e, x in zip(errors, xs))
db = 2 / n * sum(errors)
```

Then we step **against** the gradient, scaled by the **learning rate** `lr`:

```python
w = w - lr * dw
b = b - lr * db
```

One pass over the data is an **epoch**. Repeat for many epochs and `w`, `b` slide towards the best-fit line. The learning rate is a hyperparameter: too small and training crawls, too big and the loss explodes instead of shrinking.

> scikit-learn's `SGDRegressor(learning_rate="constant", eta0=0.05)` trains a linear model this way.
=== task
1. Write `gradient_step(xs, ys, w, b, lr)` that computes the gradients above and returns the updated `(w, b)`.
2. Write `train_gd(xs, ys, lr, epochs)` that starts from `w = 0.0, b = 0.0`, calls `gradient_step` `epochs` times, and returns the final `(w, b)`.
3. Train on the data with `lr=0.05` and `epochs=1000`, and print `w` and `b` rounded to 2 decimals, separated by a space.
=== hint
In `train_gd`: `for _ in range(epochs): w, b = gradient_step(xs, ys, w, b, lr)`. Remember to subtract: `w - lr * dw`.
=== starter
xs = [1, 2, 3, 4]
ys = [3, 5, 7, 9]


def gradient_step(xs, ys, w, b, lr):
    pass


def train_gd(xs, ys, lr, epochs):
    pass


# train with lr=0.05 for 1000 epochs and print w and b rounded to 2 decimals
=== solution
xs = [1, 2, 3, 4]
ys = [3, 5, 7, 9]


def gradient_step(xs, ys, w, b, lr):
    n = len(xs)
    errors = [(w * x + b) - y for x, y in zip(xs, ys)]
    dw = 2 / n * sum(e * x for e, x in zip(errors, xs))
    db = 2 / n * sum(errors)
    return w - lr * dw, b - lr * db


def train_gd(xs, ys, lr, epochs):
    w, b = 0.0, 0.0
    for _ in range(epochs):
        w, b = gradient_step(xs, ys, w, b, lr)
    return w, b


w, b = train_gd(xs, ys, 0.05, 1000)
print(round(w, 2), round(b, 2))
=== tests
expr | gradient_step() moves w and b downhill | (lambda w, b: abs(w - 0.5) < 1e-9 and abs(b - 0.3) < 1e-9)(*gradient_step([1, 2], [1, 2], 0.0, 0.0, 0.1))
expr | gradient_step() does nothing at the perfect line | gradient_step([1, 2, 3], [3, 5, 7], 2.0, 1.0, 0.1) == (2.0, 1.0)
expr | train_gd() with 0 epochs returns the starting point | train_gd([1, 2], [1, 2], 0.1, 0) == (0.0, 0.0)
expr | train_gd() converges to the best-fit line | (lambda w, b: abs(w - 0.5) < 1e-3 and abs(b - 4) < 1e-3)(*train_gd([0, 2, 4, 6], [4, 5, 6, 7], 0.02, 3000))
output | Prints the learned line | 2.0 1.0
