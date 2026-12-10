---
title: Standardization and Min-Max Scaling
kind: theory_practice
xp: 15
---
=== theory
Features often live on very different scales: age is 0-100, salary is 0-200,000. Many models (k-NN, gradient descent, anything with distances) would then care almost only about salary. **Scaling** puts features on a comparable footing.

**Standardization** (z-scores) makes a column have mean 0 and std 1:

```python
z = (x - mean) / std
```

A z-score of `2.0` means "two standard deviations above average".

**Min-max scaling** squeezes a column into the range 0 to 1:

```python
scaled = (x - min_value) / (max_value - min_value)
```

Watch out for a column where every value is the same: `std` and `max - min` are then `0`, and dividing would crash. In that case return `0.0` for every value.

> scikit-learn: `StandardScaler().fit_transform(X)` and `MinMaxScaler().fit_transform(X)`.
=== task
`mean(xs)` and `std(xs)` are given. Write:

1. `standardize(xs)`: returns a new list of z-scores. If the std is `0`, return a list of `0.0`s.
2. `min_max(xs)`: returns a new list scaled to 0-1. If max equals min, return a list of `0.0`s.

Then print both scalings of `ages`, each value rounded to 2 decimals (use a list comprehension with `round`).
=== hint
Compute `m = mean(xs)` and `s = std(xs)` once, before the list comprehension `[(x - m) / s for x in xs]`. For min-max, store `lo = min(xs)` and `hi = max(xs)` first.
=== starter
ages = [20, 30, 40, 50, 60]


def mean(xs):
    return sum(xs) / len(xs)


def std(xs):
    m = mean(xs)
    return (sum((x - m) ** 2 for x in xs) / len(xs)) ** 0.5


def standardize(xs):
    pass


def min_max(xs):
    pass


# print the rounded standardized and min-max scaled ages
=== solution
ages = [20, 30, 40, 50, 60]


def mean(xs):
    return sum(xs) / len(xs)


def std(xs):
    m = mean(xs)
    return (sum((x - m) ** 2 for x in xs) / len(xs)) ** 0.5


def standardize(xs):
    m = mean(xs)
    s = std(xs)
    if s == 0:
        return [0.0 for _ in xs]
    return [(x - m) / s for x in xs]


def min_max(xs):
    lo = min(xs)
    hi = max(xs)
    if hi == lo:
        return [0.0 for _ in xs]
    return [(x - lo) / (hi - lo) for x in xs]


print([round(z, 2) for z in standardize(ages)])
print([round(v, 2) for v in min_max(ages)])
=== tests
expr | standardize() gives mean 0 and std 1 | (lambda z: abs(mean(z)) < 1e-9 and abs(std(z) - 1) < 1e-9)(standardize([3, 7, 1, 12, 5]))
expr | standardize() computes z-scores | all(abs(a - b) < 1e-9 for a, b in zip(standardize([2, 4, 4, 4, 5, 5, 7, 9]), [-1.5, -0.5, -0.5, -0.5, 0, 0, 1, 2]))
expr | standardize() handles a constant column | standardize([5, 5, 5]) == [0.0, 0.0, 0.0]
expr | min_max() maps the range onto 0 to 1 | min_max([10, 15, 20]) == [0.0, 0.5, 1.0] and min_max([4, 2, 3]) == [1.0, 0.0, 0.5]
expr | min_max() handles a constant column | min_max([7, 7]) == [0.0, 0.0]
output | Prints both scalings | [-1.41, -0.71, 0.0, 0.71, 1.41]\n[0.0, 0.25, 0.5, 0.75, 1.0]
