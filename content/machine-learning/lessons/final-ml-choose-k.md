---
title: Final Challenge: Choosing k with Cross-Validation
kind: mastery
xp: 25
gems: 5
---
=== theory
How do you pick `k` for k-NN? Not by looking at the test set! Use **cross-validation** on the training data. With small datasets a popular choice is **leave-one-out (LOO)** cross-validation, which is k-fold with as many folds as rows:

1. For each row `i`, train on **all the other rows** and predict row `i`.
2. The LOO accuracy is the fraction of rows predicted correctly.

Run it for every candidate `k` and pick the best. `k=1` is very sensitive to noisy points; a larger `k` smooths them out, until it gets so large that it just predicts the majority class.

> scikit-learn: `cross_val_score(KNeighborsClassifier(n_neighbors=k), X, y, cv=LeaveOneOut())`, or let `GridSearchCV` try every `k` for you.
=== task
`knn_predict(X, y, query, k)` is given. Write:

1. `loo_accuracy(X, y, k)`: leave-one-out accuracy of k-NN on the dataset.
2. `best_k(X, y, ks)`: returns the `k` from `ks` with the highest LOO accuracy; on a tie keep the **smaller** `k` (check `ks` in order, switch only on a strictly higher accuracy).

Then print the LOO accuracy of each `k` in `[1, 3, 5, 7]` rounded to 2 decimals, and the best `k`:

```
k=1: 0.58
k=3: 0.67
k=5: 0.58
k=7: 0.67
best k: 3
```
=== hint
For row `i`, build `X_rest = X[:i] + X[i + 1:]` and `y_rest = y[:i] + y[i + 1:]`, then compare `knn_predict(X_rest, y_rest, X[i], k)` with `y[i]`.
=== starter
from collections import Counter

# one feature (e.g. message length), labels with a couple of noisy points
X = [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12]]
y = ["a", "a", "b", "a", "a", "a", "b", "b", "a", "b", "b", "b"]


def knn_predict(X, y, query, k):
    pairs = sorted(zip(X, y), key=lambda p: sum((a - b) ** 2 for a, b in zip(p[0], query)))
    return Counter(label for _, label in pairs[:k]).most_common(1)[0][0]


def loo_accuracy(X, y, k):
    pass


def best_k(X, y, ks):
    pass


# print the LOO accuracy for k in [1, 3, 5, 7] and the best k
=== solution
from collections import Counter

# one feature (e.g. message length), labels with a couple of noisy points
X = [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12]]
y = ["a", "a", "b", "a", "a", "a", "b", "b", "a", "b", "b", "b"]


def knn_predict(X, y, query, k):
    pairs = sorted(zip(X, y), key=lambda p: sum((a - b) ** 2 for a, b in zip(p[0], query)))
    return Counter(label for _, label in pairs[:k]).most_common(1)[0][0]


def loo_accuracy(X, y, k):
    correct = 0
    for i in range(len(X)):
        X_rest = X[:i] + X[i + 1:]
        y_rest = y[:i] + y[i + 1:]
        if knn_predict(X_rest, y_rest, X[i], k) == y[i]:
            correct += 1
    return correct / len(X)


def best_k(X, y, ks):
    best, best_acc = None, None
    for k in ks:
        acc = loo_accuracy(X, y, k)
        if best_acc is None or acc > best_acc:
            best, best_acc = k, acc
    return best


for k in [1, 3, 5, 7]:
    print(f"k={k}: {round(loo_accuracy(X, y, k), 2)}")
print("best k:", best_k(X, y, [1, 3, 5, 7]))
=== tests
expr | loo_accuracy() leaves each row out | loo_accuracy([[0], [1], [10], [11]], ["a", "a", "b", "b"], 1) == 1.0
expr | loo_accuracy() never predicts a row from itself | loo_accuracy([[0], [1], [2]], ["a", "b", "a"], 1) == 0.0
expr | best_k() picks the most accurate k | best_k([[0], [1], [2], [3], [10], [11], [12], [13], [2.5]], ["a", "a", "a", "a", "b", "b", "b", "b", "b"], [1, 3]) == 3
expr | best_k() keeps the smaller k on ties | best_k([[0], [1], [2], [10], [11], [12]], ["a", "a", "a", "b", "b", "b"], [1, 3]) == 1
output | Prints the accuracies and the best k | k=1: 0.58\nk=3: 0.67\nk=5: 0.58\nk=7: 0.67\nbest k: 3
