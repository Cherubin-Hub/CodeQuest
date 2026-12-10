---
title: Training vs Inference
kind: theory_practice
xp: 10
---
=== theory
Every model has two phases:

1. **Training** (`fit`): look at labelled examples and learn some numbers, the model's **parameters**.
2. **Inference** (`predict`): use those learned numbers on new rows, **without** looking at their labels.

scikit-learn gives every model the same two methods, and we'll copy that style. The simplest possible regression model just learns the **mean** of the training labels and predicts it for everything. It's called a **baseline**: any real model must beat it.

```python
class MeanRegressor:
    def fit(self, X, y):
        self.mean_ = sum(y) / len(y)   # learned parameter
        return self

    def predict(self, X):
        return [self.mean_ for _ in X]
```

Learned attributes end with an underscore (`mean_`, `coef_`) by scikit-learn convention, so you can tell them apart from settings you pass in. `fit` returns `self` so you can chain: `MeanRegressor().fit(X, y).predict(X_new)`.

> The scikit-learn version is `DummyRegressor(strategy="mean")`.
=== task
Build a **baseline classifier** in the same style:

- `class MajorityClassifier` with `fit(self, X, y)` that stores the most common label of `y` in `self.label_` and returns `self`. If two labels tie, keep the one that appears **first** in `y`.
- `predict(self, X)` returns a list with `self.label_` once per row of `X`.

Then train it on `X_train`/`y_train` and print its predictions for `X_new`.
=== hint
Count labels with a dictionary or `collections.Counter`. `Counter(y).most_common(1)[0][0]` returns the most common label, and on ties it keeps the label that was seen first.
=== starter
X_train = [[1, 0], [3, 1], [2, 2], [5, 1], [4, 4]]
y_train = ["no", "yes", "no", "no", "yes"]
X_new = [[9, 9], [0, 0], [3, 3]]


class MajorityClassifier:
    def fit(self, X, y):
        pass

    def predict(self, X):
        pass


# train the model and print predictions for X_new
=== solution
from collections import Counter

X_train = [[1, 0], [3, 1], [2, 2], [5, 1], [4, 4]]
y_train = ["no", "yes", "no", "no", "yes"]
X_new = [[9, 9], [0, 0], [3, 3]]


class MajorityClassifier:
    def fit(self, X, y):
        self.label_ = Counter(y).most_common(1)[0][0]
        return self

    def predict(self, X):
        return [self.label_ for _ in X]


model = MajorityClassifier().fit(X_train, y_train)
print(model.predict(X_new))
=== tests
expr | fit() returns the model itself | (lambda m: m.fit([[1]], ["a"]) is m)(MajorityClassifier())
expr | fit() learns the most common label | MajorityClassifier().fit([[0]] * 4, [1, 0, 1, 1]).label_ == 1
expr | Ties go to the label seen first | MajorityClassifier().fit([[0]] * 4, ["b", "a", "a", "b"]).label_ == "b"
expr | predict() returns one prediction per row | MajorityClassifier().fit([[0], [1]], ["x", "x"]).predict([[5], [6], [7]]) == ["x", "x", "x"]
output | Prints the predictions | ['no', 'no', 'no']
