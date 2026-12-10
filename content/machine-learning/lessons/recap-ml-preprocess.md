---
title: Recap: Fit on Train, Transform Both
kind: mastery
xp: 25
gems: 5
---
=== theory
Scalers and encoders **learn** something too: a mean and std, a min and max, a list of categories. So they follow the same rule as models:

> **Fit only on the training set**, then use those same learned numbers to transform both the training and the test set.

If you computed the mean over *all* the data, information about the test set would sneak into training. That's called **data leakage**, and it makes test scores look better than real life. The test set must stay unseen until the end.

```python
params = fit_scaler(train_sizes)          # learn mean/std from TRAIN only
train_scaled = transform(train_sizes, params)
test_scaled = transform(test_sizes, params)  # reuse the train numbers
```

That's why scikit-learn transformers have separate methods: `scaler.fit(X_train)`, then `scaler.transform(X_train)` and `scaler.transform(X_test)`. Never call `fit` on the test set.
=== task
Write a reusable standard scaler and a reusable one-hot encoder:

1. `fit_scaler(xs)` returns a tuple `(mean, std)` of the list (population std).
2. `transform(xs, params)` returns `[(x - mean) / std for x in xs]` using the given `params`. If the std is `0`, return all `0.0`s.
3. `fit_categories(values)` returns the sorted distinct values.
4. `one_hot(values, categories)` returns a list with one 0/1 list per value (all zeros for unseen values).

Then fit on the training data only and print:

1. the test sizes standardized with the **training** mean/std, each rounded to 2 decimals,
2. the one-hot encoding of `test_types`.

Expected output:

```
[0.0, 2.0]
[[1, 0], [0, 0]]
```
=== hint
`fit_scaler` computes `m = sum(xs) / len(xs)` and then the std from it. `transform` unpacks `m, s = params`. `one_hot` loops over the values and builds `[1 if c == v else 0 for c in categories]` for each.
=== starter
train_sizes = [40, 60, 80, 100, 120]
test_sizes = [80, 136.57]
train_types = ["flat", "house", "flat"]
test_types = ["flat", "castle"]


def fit_scaler(xs):
    pass


def transform(xs, params):
    pass


def fit_categories(values):
    pass


def one_hot(values, categories):
    pass


# fit on the training data, then print the transformed test data
=== solution
train_sizes = [40, 60, 80, 100, 120]
test_sizes = [80, 136.57]
train_types = ["flat", "house", "flat"]
test_types = ["flat", "castle"]


def fit_scaler(xs):
    m = sum(xs) / len(xs)
    s = (sum((x - m) ** 2 for x in xs) / len(xs)) ** 0.5
    return (m, s)


def transform(xs, params):
    m, s = params
    if s == 0:
        return [0.0 for _ in xs]
    return [(x - m) / s for x in xs]


def fit_categories(values):
    return sorted(set(values))


def one_hot(values, categories):
    return [[1 if c == v else 0 for c in categories] for v in values]


params = fit_scaler(train_sizes)
categories = fit_categories(train_types)
print([round(z, 2) for z in transform(test_sizes, params)])
print(one_hot(test_types, categories))
=== tests
expr | fit_scaler() returns the mean and population std | (lambda p: abs(p[0] - 5) < 1e-9 and abs(p[1] - 2) < 1e-9)(fit_scaler([2, 4, 4, 4, 5, 5, 7, 9]))
expr | transform() uses the params it is given | transform([10, 14], (10, 2)) == [0.0, 2.0]
expr | transform() handles a zero std | transform([3, 4], (3, 0)) == [0.0, 0.0]
expr | fit_categories() returns sorted distinct values | fit_categories(["b", "a", "b"]) == ["a", "b"]
expr | one_hot() encodes every value | one_hot(["b", "x", "a"], ["a", "b"]) == [[0, 1], [0, 0], [1, 0]]
output | Prints the test data transformed with training statistics | [0.0, 2.0]\n[[1, 0], [0, 0]]
