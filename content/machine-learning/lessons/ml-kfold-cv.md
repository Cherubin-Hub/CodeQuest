---
title: k-Fold Cross-Validation
kind: theory_practice
xp: 15
---
=== theory
One train/test split is a single roll of the dice: with a small dataset, a lucky or unlucky split can change the score a lot. **k-fold cross-validation** gives a steadier estimate:

1. Cut the data into `k` equal **folds**.
2. For each fold: train on the other `k - 1` folds, test on this one.
3. Report the **mean** (and the spread) of the `k` scores.

Every row is used for testing exactly once. With `n = 10` rows and `k = 3`, the fold sizes are `4, 3, 3`: when `n` doesn't divide evenly, the **first** `n % k` folds get one extra row.

```python
# n=10, k=3
# fold 0: test [0, 1, 2, 3]   train [4..9]
# fold 1: test [4, 5, 6]      train [0..3, 7..9]
# fold 2: test [7, 8, 9]      train [0..6]
```

Cross-validation is how you compare models or choose hyperparameters (like `k` in k-NN) **without touching the test set**.

> scikit-learn: `KFold(n_splits=3)` produces the same folds (when not shuffled), and `cross_val_score(model, X, y, cv=3)` runs the whole loop.
=== task
`fit_line` (least squares) is given.

1. Write `k_fold_indices(n, k)` that returns a list of `k` tuples `(train_idx, test_idx)`, each a list of row indices, using contiguous folds as described above.
2. Write `cross_val_mse(xs, ys, k)` that, for each fold, fits a line on the training rows, computes the MSE on the test rows, and returns the list of fold MSEs.
3. Print the fold MSEs (each rounded to 2 decimals) and their mean rounded to 2 decimals:

```
[1.44, 0.98, 0.85]
mean: 1.09
```
=== hint
Keep a `start = 0`. For fold `i`, its size is `n // k + (1 if i < n % k else 0)`; the test indices are `list(range(start, start + size))` and the training indices are every other index. Move `start` forward by `size` at the end of each loop.
=== starter
xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
ys = [3, 4, 7, 8, 9, 13, 15, 15, 18, 21]


def fit_line(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    w = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return w, my - w * mx


def k_fold_indices(n, k):
    pass


def cross_val_mse(xs, ys, k):
    pass


# print the rounded fold MSEs and their mean for k=3
=== solution
xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
ys = [3, 4, 7, 8, 9, 13, 15, 15, 18, 21]


def fit_line(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    w = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return w, my - w * mx


def k_fold_indices(n, k):
    folds = []
    start = 0
    for i in range(k):
        size = n // k + (1 if i < n % k else 0)
        test_idx = list(range(start, start + size))
        train_idx = [j for j in range(n) if j not in test_idx]
        folds.append((train_idx, test_idx))
        start += size
    return folds


def cross_val_mse(xs, ys, k):
    scores = []
    for train_idx, test_idx in k_fold_indices(len(xs), k):
        w, b = fit_line([xs[i] for i in train_idx], [ys[i] for i in train_idx])
        errors = [(w * xs[i] + b - ys[i]) ** 2 for i in test_idx]
        scores.append(sum(errors) / len(errors))
    return scores


scores = cross_val_mse(xs, ys, 3)
print([round(s, 2) for s in scores])
print("mean:", round(sum(scores) / len(scores), 2))
=== tests
expr | k_fold_indices() makes k folds | len(k_fold_indices(10, 3)) == 3 and len(k_fold_indices(6, 2)) == 2
expr | The first n % k folds get an extra row | [len(te) for tr, te in k_fold_indices(10, 3)] == [4, 3, 3] and [len(te) for tr, te in k_fold_indices(7, 4)] == [2, 2, 2, 1]
expr | Folds are contiguous and cover every row once | [te for tr, te in k_fold_indices(5, 2)] == [[0, 1, 2], [3, 4]]
expr | Training indices are all the other rows | k_fold_indices(5, 2)[1][0] == [0, 1, 2] and k_fold_indices(4, 4)[2] == ([0, 1, 3], [2])
expr | cross_val_mse() returns one score per fold | (lambda s: len(s) == 2 and all(v < 1e-9 for v in s))(cross_val_mse([1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10, 12], 2))
output | Prints the fold scores and their mean | [1.44, 0.98, 0.85]\nmean: 1.09
