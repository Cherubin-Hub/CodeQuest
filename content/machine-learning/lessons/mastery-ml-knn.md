---
title: Challenge: Fruit Classifier with Scaling
kind: mastery
xp: 25
gems: 5
---
=== theory
Time to combine scaling and k-NN, and to **see** why scaling matters.

The fruit dataset has two features: **weight** in grams (140-170) and **sweetness** on a 1-10 scale. Without scaling, a 10-gram weight difference counts more than the whole sweetness range, so k-NN basically ignores sweetness, even though sweetness is what tells apples from lemons.

The fix is min-max scaling, fitted **per column** on the training set:

```python
# params = [(lo, hi) for each column], learned from X_train
scaled_row = [(v - lo) / (hi - lo) for v, (lo, hi) in zip(row, params)]
```

Test values can fall slightly outside 0-1 after scaling, and that's fine.

> scikit-learn chains the steps: `make_pipeline(MinMaxScaler(), KNeighborsClassifier(n_neighbors=3))`.
=== task
`euclidean` and `knn_predict` are given. Write:

1. `fit_min_max(X)`: returns a list of `(min, max)` tuples, one per column of `X`.
2. `transform_min_max(X, params)`: returns a new 2-D list with every value scaled by its column's `(min, max)`. (No column here is constant.)
3. `accuracy(y_true, y_pred)`: the fraction of positions where the two lists match.
4. `evaluate(X_tr, y_tr, X_te, y_te, k)`: predicts every test row with `knn_predict` and returns the accuracy.

Then print:

```
unscaled: 0.5
scaled: 1.0
```

The first line uses the raw features. For the second, fit the scaler on `X_train` only and transform both sets.
=== hint
Column `j` is `[row[j] for row in X]`, and `len(X[0])` is the number of columns. In `evaluate`, build `preds = [knn_predict(X_tr, y_tr, row, k) for row in X_te]`.
=== starter
from collections import Counter

X_train = [[150, 7], [170, 8], [160, 6], [140, 2], [155, 3], [165, 1]]
y_train = ["apple", "apple", "apple", "lemon", "lemon", "lemon"]
X_test = [[158, 7], [148, 2], [168, 2], [145, 8]]
y_test = ["apple", "lemon", "lemon", "apple"]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def knn_predict(X, y, query, k):
    pairs = sorted(zip(X, y), key=lambda p: euclidean(p[0], query))
    return Counter(label for _, label in pairs[:k]).most_common(1)[0][0]


def fit_min_max(X):
    pass


def transform_min_max(X, params):
    pass


def accuracy(y_true, y_pred):
    pass


def evaluate(X_tr, y_tr, X_te, y_te, k):
    pass


# print the unscaled and scaled accuracy with k=3
=== solution
from collections import Counter

X_train = [[150, 7], [170, 8], [160, 6], [140, 2], [155, 3], [165, 1]]
y_train = ["apple", "apple", "apple", "lemon", "lemon", "lemon"]
X_test = [[158, 7], [148, 2], [168, 2], [145, 8]]
y_test = ["apple", "lemon", "lemon", "apple"]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def knn_predict(X, y, query, k):
    pairs = sorted(zip(X, y), key=lambda p: euclidean(p[0], query))
    return Counter(label for _, label in pairs[:k]).most_common(1)[0][0]


def fit_min_max(X):
    params = []
    for j in range(len(X[0])):
        col = [row[j] for row in X]
        params.append((min(col), max(col)))
    return params


def transform_min_max(X, params):
    return [[(v - lo) / (hi - lo) for v, (lo, hi) in zip(row, params)] for row in X]


def accuracy(y_true, y_pred):
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    return correct / len(y_true)


def evaluate(X_tr, y_tr, X_te, y_te, k):
    preds = [knn_predict(X_tr, y_tr, row, k) for row in X_te]
    return accuracy(y_te, preds)


print("unscaled:", evaluate(X_train, y_train, X_test, y_test, 3))
params = fit_min_max(X_train)
X_train_s = transform_min_max(X_train, params)
X_test_s = transform_min_max(X_test, params)
print("scaled:", evaluate(X_train_s, y_train, X_test_s, y_test, 3))
=== tests
expr | fit_min_max() learns (min, max) per column | fit_min_max([[1, 10], [3, 30], [2, 20]]) == [(1, 3), (10, 30)]
expr | transform_min_max() scales each column with its own range | transform_min_max([[2, 20], [4, 10]], [(0, 4), (10, 30)]) == [[0.5, 0.5], [1.0, 0.0]]
expr | accuracy() is the fraction of matches | accuracy([1, 0, 1, 1], [1, 1, 1, 0]) == 0.5 and accuracy(["a"], ["a"]) == 1.0
expr | evaluate() scores k-NN predictions | evaluate([[0], [1], [10], [11]], ["a", "a", "b", "b"], [[2], [9], [0]], ["a", "b", "b"], 1) == 2 / 3
output | Prints both accuracies | unscaled: 0.5\nscaled: 1.0
