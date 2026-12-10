---
title: Reading: The Exploding Training Loop
kind: theory_practice
xp: 15
---
=== theory
When a training loop misbehaves, **log the loss every epoch**. The shape of the loss curve tells you a lot:

- **Goes down, then flattens**: healthy.
- **Goes up and up** (or becomes `inf`/`nan`): the update has the wrong **sign** (climbing uphill), or the learning rate is too large.
- **Goes down but ends high**: a gradient may be wrong, or the model is underfitting.

To check a gradient by hand, remember for `prediction = w * x + b` and MSE loss:

```python
dw = 2 / n * sum(error * x)   # error = prediction - y
db = 2 / n * sum(error)       # no x here!
```

and the update always **subtracts**: `w -= lr * dw`.

> In PyTorch the same three lines are `loss.backward()`, `optimizer.step()`, `optimizer.zero_grad()`; the sign and the gradients are handled for you, but a too-large learning rate still explodes.
=== task
This script fits delivery time (minutes) from distance (km), but the loss grows every epoch. Read `train` and fix **two** bugs:

1. The gradient of `b` wrongly multiplies each error by `x`.
2. The update climbs uphill instead of downhill.

Keep the loss `history` logging. After the fix the loss must go down every epoch and the program prints:

```
loss went down: True
w=3.0 b=5.0
```
=== hint
`db` should be `2 / n * sum(errors)`, and both updates should use `-`: `w = w - lr * dw`, `b = b - lr * db`.
=== starter
# delivery_model.py
distance = [1, 2, 3, 4, 5]
minutes = [8, 11, 14, 17, 20]


def mse(xs, ys, w, b):
    return sum((w * x + b - y) ** 2 for x, y in zip(xs, ys)) / len(xs)


def train(xs, ys, lr, epochs):
    w, b = 0.0, 0.0
    n = len(xs)
    history = []
    for _ in range(epochs):
        errors = [(w * x + b) - y for x, y in zip(xs, ys)]
        dw = 2 / n * sum(e * x for e, x in zip(errors, xs))
        db = 2 / n * sum(e * x for e, x in zip(errors, xs))
        w = w + lr * dw
        b = b + lr * db
        history.append(mse(xs, ys, w, b))
    return w, b, history


w, b, history = train(distance, minutes, 0.05, 2000)
print("loss went down:", history[-1] < history[0])
print(f"w={round(w, 2)} b={round(b, 2)}")
=== solution
# delivery_model.py
distance = [1, 2, 3, 4, 5]
minutes = [8, 11, 14, 17, 20]


def mse(xs, ys, w, b):
    return sum((w * x + b - y) ** 2 for x, y in zip(xs, ys)) / len(xs)


def train(xs, ys, lr, epochs):
    w, b = 0.0, 0.0
    n = len(xs)
    history = []
    for _ in range(epochs):
        errors = [(w * x + b) - y for x, y in zip(xs, ys)]
        dw = 2 / n * sum(e * x for e, x in zip(errors, xs))
        db = 2 / n * sum(errors)
        w = w - lr * dw
        b = b - lr * db
        history.append(mse(xs, ys, w, b))
    return w, b, history


w, b, history = train(distance, minutes, 0.05, 2000)
print("loss went down:", history[-1] < history[0])
print(f"w={round(w, 2)} b={round(b, 2)}")
=== tests
expr | One step uses the correct gradients | (lambda r: abs(r[0] - 0.5) < 1e-9 and abs(r[1] - 0.3) < 1e-9)(train([1, 2], [1, 2], 0.1, 1))
expr | The loss decreases every epoch | (lambda h: all(a > b for a, b in zip(h, h[1:])))(train(distance, minutes, 0.05, 50)[2])
expr | train() still logs one loss per epoch | len(train([1, 2], [1, 2], 0.1, 7)[2]) == 7
expr | Training recovers the true line | abs(w - 3) < 1e-3 and abs(b - 5) < 1e-3
output | Prints the training result | loss went down: True\nw=3.0 b=5.0
