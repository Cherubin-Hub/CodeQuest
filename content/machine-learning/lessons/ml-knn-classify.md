---
title: k-Nearest Neighbours
kind: theory_practice
xp: 15
---
=== theory
**k-nearest neighbours (k-NN)** might be the simplest classifier there is:

1. **Training**: just remember all the training rows. That's it!
2. **Prediction** for a new row: measure its distance to every training row, take the `k` closest, and let them **vote**. The most common label wins.

```python
# distances from the query to each training row, paired with their labels
pairs = [(2.0, "cat"), (0.5, "dog"), (1.1, "dog"), (3.4, "cat")]
pairs.sort(key=lambda p: p[0])        # closest first
top3 = [label for _, label in pairs[:3]]   # ['dog', 'dog', 'cat'] -> "dog"
```

`k` is a **hyperparameter**: a setting you choose rather than something learned. `k=1` copies the single closest row (sensitive to noise); a bigger `k` gives smoother decisions. An odd `k` avoids ties with two classes.

For voting, `Counter(labels).most_common(1)[0][0]` returns the most common label; on a tie it keeps the label that appears first, which is the **nearer** one because the labels are sorted by distance.

> scikit-learn: `KNeighborsClassifier(n_neighbors=3).fit(X_train, y_train).predict(X_new)`.
=== task
`euclidean(a, b)` is given. Write:

1. `nearest_labels(X, y, query, k)`: returns the labels of the `k` training rows closest to `query`, closest first. (Python's `sort` is stable, so rows at equal distance keep their original order.)
2. `knn_predict(X, y, query, k)`: returns the majority label among `nearest_labels(...)`.

Then print the predictions for `[2, 2]` and `[7, 8]` with `k=3`, separated by a space.
=== hint
Build `pairs = [(euclidean(row, query), label) for row, label in zip(X, y)]`, sort with `key=lambda p: p[0]`, and keep the labels of `pairs[:k]`. Then use `Counter` in `knn_predict`.
=== starter
from collections import Counter

X_train = [[1, 1], [2, 1], [1, 3], [6, 7], [7, 7], [8, 9], [3, 2]]
y_train = ["red", "red", "red", "blue", "blue", "blue", "blue"]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def nearest_labels(X, y, query, k):
    pass


def knn_predict(X, y, query, k):
    pass


# print the predictions for [2, 2] and [7, 8] with k=3
=== solution
from collections import Counter

X_train = [[1, 1], [2, 1], [1, 3], [6, 7], [7, 7], [8, 9], [3, 2]]
y_train = ["red", "red", "red", "blue", "blue", "blue", "blue"]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def nearest_labels(X, y, query, k):
    pairs = [(euclidean(row, query), label) for row, label in zip(X, y)]
    pairs.sort(key=lambda p: p[0])
    return [label for _, label in pairs[:k]]


def knn_predict(X, y, query, k):
    return Counter(nearest_labels(X, y, query, k)).most_common(1)[0][0]


print(knn_predict(X_train, y_train, [2, 2], 3), knn_predict(X_train, y_train, [7, 8], 3))
=== tests
expr | nearest_labels() returns the k closest labels, closest first | nearest_labels([[0], [10], [3], [6]], ["a", "b", "c", "d"], [4], 3) == ["c", "d", "a"]
expr | nearest_labels() respects k | len(nearest_labels([[0], [1], [2]], [0, 1, 2], [0], 1)) == 1
expr | knn_predict() takes a majority vote | knn_predict([[0], [1], [2], [9]], ["x", "y", "y", "x"], [0], 3) == "y"
expr | knn_predict() with k=1 copies the closest row | knn_predict([[0], [1], [2], [9]], ["x", "y", "y", "x"], [8], 1) == "x"
output | Prints both predictions | red blue
