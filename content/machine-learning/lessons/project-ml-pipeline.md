---
title: Final Project: Student Pass Predictor
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and you complete the level!

A school wants an early-warning tool: from a student's **study hours per week** and **attendance rate**, predict whether they'll **pass** the exam, so teachers can offer help early. You'll build the whole machine learning pipeline from scratch, exactly the way a scikit-learn project is structured:

```
split -> scale -> train -> predict -> evaluate -> report
```

It pulls together everything from this level:

- **Datasets** as lists of dictionaries, features `X` and labels `y`
- A reproducible **train/test split** with a seed
- **Standardization** fitted on the training set only (no leakage!)
- **Logistic regression** trained with **gradient descent**
- A **decision threshold**
- **Accuracy, precision, recall and F1**

Tips:

1. **Build one function at a time** and test it with tiny inputs you can check by hand, e.g. `print(fit_scaler([[1], [3]]))`.
2. **Keep the test set locked away** until the very end: only `transform` and `predict` may touch it.
3. The checker calls each function with its own data, so make them general, not tied to the student dataset.

> For reference, the scikit-learn version of this whole project is about six lines: `train_test_split`, `make_pipeline(StandardScaler(), LogisticRegression())`, `.fit`, `.predict`, and `classification_report`.
=== task
Using the `students` dataset, build:

1. `train_test_split(rows, test_ratio, seed)`: copy `rows`, shuffle the copy with `random.Random(seed).shuffle`, and return `(train, test)` where `test` is the first `int(len(rows) * test_ratio)` shuffled rows. Don't change `rows`.
2. `to_xy(rows, feature_keys, label_key)`: returns `(X, y)`.
3. `fit_scaler(X)`: returns a list with one `(mean, std)` tuple per column (population std).
4. `transform(X, params)`: returns a new 2-D list of z-scores using the given params; a column with std `0` becomes `0.0`.
5. `sigmoid(z)`.
6. `train_logistic(X, y, lr, epochs)`: start with one weight `0.0` per feature and bias `0.0`. Each epoch, compute every row's probability `sigmoid(sum(w * x) + bias)`, the errors `p - y`, then update each weight `j` by `lr * mean(error * x_j)` and the bias by `lr * mean(error)` (subtracting). Return `(weights, bias)`.
7. `predict(X, weights, bias, threshold=0.5)`: list of `1`/`0` labels (`1` when the probability is `>= threshold`).
8. `evaluate(y_true, y_pred)`: dictionary with `"accuracy"`, `"precision"`, `"recall"`, `"f1"` (in that order) for the positive class `1`, each rounded to 3 decimals, `0.0` instead of dividing by zero.
9. Run the pipeline: split with `test_ratio=0.25`, `seed=42`; features `["hours", "attendance"]`, label `"passed"`; fit the scaler on the **training** features only and transform both sets; train with `lr=0.5`, `epochs=500`; predict the test set; then print:

```
train: 15 test: 5
accuracy: 0.8
precision: 0.75
recall: 1.0
f1: 0.857
```
=== hint
Most pieces come straight from earlier lessons. For `train_logistic` with several features:

```python
n, d = len(X), len(X[0])
for _ in range(epochs):
    probs = [sigmoid(sum(w * x for w, x in zip(weights, row)) + bias) for row in X]
    errors = [p - t for p, t in zip(probs, y)]
    for j in range(d):
        weights[j] -= lr * sum(e * row[j] for e, row in zip(errors, X)) / n
    bias -= lr * sum(errors) / n
```

Print the report with a loop over `report.items()`.
=== starter
import math
import random

students = [
    {"hours": 2, "attendance": 0.60, "passed": 0},
    {"hours": 9, "attendance": 0.95, "passed": 1},
    {"hours": 5, "attendance": 0.80, "passed": 1},
    {"hours": 1, "attendance": 0.50, "passed": 0},
    {"hours": 7, "attendance": 0.70, "passed": 1},
    {"hours": 3, "attendance": 0.90, "passed": 0},
    {"hours": 8, "attendance": 0.85, "passed": 1},
    {"hours": 4, "attendance": 0.65, "passed": 0},
    {"hours": 6, "attendance": 0.90, "passed": 1},
    {"hours": 2, "attendance": 0.75, "passed": 0},
    {"hours": 10, "attendance": 0.80, "passed": 1},
    {"hours": 5, "attendance": 0.55, "passed": 0},
    {"hours": 6, "attendance": 0.60, "passed": 0},
    {"hours": 3, "attendance": 0.95, "passed": 1},
    {"hours": 8, "attendance": 0.60, "passed": 1},
    {"hours": 1, "attendance": 0.85, "passed": 0},
    {"hours": 7, "attendance": 0.95, "passed": 1},
    {"hours": 4, "attendance": 0.85, "passed": 1},
    {"hours": 3, "attendance": 0.70, "passed": 0},
    {"hours": 9, "attendance": 0.65, "passed": 1},
]

# 1. train_test_split(rows, test_ratio, seed)

# 2. to_xy(rows, feature_keys, label_key)

# 3. fit_scaler(X)

# 4. transform(X, params)

# 5. sigmoid(z)

# 6. train_logistic(X, y, lr, epochs)

# 7. predict(X, weights, bias, threshold=0.5)

# 8. evaluate(y_true, y_pred)

# 9. Run the pipeline and print the report
=== solution
import math
import random

students = [
    {"hours": 2, "attendance": 0.60, "passed": 0},
    {"hours": 9, "attendance": 0.95, "passed": 1},
    {"hours": 5, "attendance": 0.80, "passed": 1},
    {"hours": 1, "attendance": 0.50, "passed": 0},
    {"hours": 7, "attendance": 0.70, "passed": 1},
    {"hours": 3, "attendance": 0.90, "passed": 0},
    {"hours": 8, "attendance": 0.85, "passed": 1},
    {"hours": 4, "attendance": 0.65, "passed": 0},
    {"hours": 6, "attendance": 0.90, "passed": 1},
    {"hours": 2, "attendance": 0.75, "passed": 0},
    {"hours": 10, "attendance": 0.80, "passed": 1},
    {"hours": 5, "attendance": 0.55, "passed": 0},
    {"hours": 6, "attendance": 0.60, "passed": 0},
    {"hours": 3, "attendance": 0.95, "passed": 1},
    {"hours": 8, "attendance": 0.60, "passed": 1},
    {"hours": 1, "attendance": 0.85, "passed": 0},
    {"hours": 7, "attendance": 0.95, "passed": 1},
    {"hours": 4, "attendance": 0.85, "passed": 1},
    {"hours": 3, "attendance": 0.70, "passed": 0},
    {"hours": 9, "attendance": 0.65, "passed": 1},
]


def train_test_split(rows, test_ratio, seed):
    shuffled = rows[:]
    random.Random(seed).shuffle(shuffled)
    n_test = int(len(rows) * test_ratio)
    return shuffled[n_test:], shuffled[:n_test]


def to_xy(rows, feature_keys, label_key):
    X = [[row[k] for k in feature_keys] for row in rows]
    y = [row[label_key] for row in rows]
    return X, y


def fit_scaler(X):
    params = []
    for j in range(len(X[0])):
        col = [row[j] for row in X]
        m = sum(col) / len(col)
        s = (sum((v - m) ** 2 for v in col) / len(col)) ** 0.5
        params.append((m, s))
    return params


def transform(X, params):
    return [[(v - m) / s if s != 0 else 0.0 for v, (m, s) in zip(row, params)] for row in X]


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


def train_logistic(X, y, lr, epochs):
    n, d = len(X), len(X[0])
    weights = [0.0] * d
    bias = 0.0
    for _ in range(epochs):
        probs = [sigmoid(sum(w * x for w, x in zip(weights, row)) + bias) for row in X]
        errors = [p - t for p, t in zip(probs, y)]
        for j in range(d):
            weights[j] -= lr * sum(e * row[j] for e, row in zip(errors, X)) / n
        bias -= lr * sum(errors) / n
    return weights, bias


def predict(X, weights, bias, threshold=0.5):
    labels = []
    for row in X:
        p = sigmoid(sum(w * x for w, x in zip(weights, row)) + bias)
        labels.append(1 if p >= threshold else 0)
    return labels


def evaluate(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {
        "accuracy": round(correct / len(y_true), 3),
        "precision": round(precision, 3),
        "recall": round(recall, 3),
        "f1": round(f1, 3),
    }


train_rows, test_rows = train_test_split(students, 0.25, 42)
X_train, y_train = to_xy(train_rows, ["hours", "attendance"], "passed")
X_test, y_test = to_xy(test_rows, ["hours", "attendance"], "passed")

params = fit_scaler(X_train)
X_train_s = transform(X_train, params)
X_test_s = transform(X_test, params)

weights, bias = train_logistic(X_train_s, y_train, 0.5, 500)
y_pred = predict(X_test_s, weights, bias)
report = evaluate(y_test, y_pred)

print("train:", len(X_train), "test:", len(X_test))
for metric, value in report.items():
    print(f"{metric}: {value}")
=== tests
expr | Requirement 1: train_test_split() splits a seeded shuffled copy | (lambda d: (lambda tr, te: len(te) == 2 and sorted(tr + te) == list(range(10)) and te == (lambda s: (random.Random(9).shuffle(s), s[:2])[1])(list(range(10))) and d == list(range(10)))(*train_test_split(d, 0.25, 9)))(list(range(10)))
expr | Requirement 2: to_xy() separates features and labels | to_xy([{"a": 1, "b": 2, "t": 1}, {"a": 3, "b": 4, "t": 0}], ["b", "a"], "t") == ([[2, 1], [4, 3]], [1, 0])
expr | Requirement 3: fit_scaler() learns mean and std per column | (lambda p: abs(p[0][0] - 2) < 1e-9 and abs(p[0][1] - 1) < 1e-9 and abs(p[1][0] - 10) < 1e-9 and abs(p[1][1] - 0) < 1e-9)(fit_scaler([[1, 10], [3, 10]]))
expr | Requirement 4: transform() standardizes with the given params | transform([[3, 5], [1, 5]], [(2, 1), (5, 0)]) == [[1.0, 0.0], [-1.0, 0.0]]
expr | Requirement 5: sigmoid() maps 0 to 0.5 | sigmoid(0) == 0.5 and 0.98 < sigmoid(4) < 0.99
expr | Requirement 6: train_logistic() takes correct gradient steps | (lambda r: all(abs(a - b) < 1e-9 for a, b in zip(r[0], [0.05, -0.05])) and abs(r[1]) < 1e-9)(train_logistic([[-1, 1], [1, -1]], [0, 1], 0.1, 1))
expr | Requirement 6: train_logistic() learns to separate classes | (lambda r: predict([[-2], [2]], r[0], r[1]) == [0, 1])(train_logistic([[-2], [-1], [1], [2]], [0, 0, 1, 1], 0.5, 200))
expr | Requirement 7: predict() applies the threshold | predict([[1], [-1], [0]], [2.0], 0.0) == [1, 0, 1] and predict([[1]], [2.0], 0.0, 0.9) == [0]
expr | Requirement 8: evaluate() reports rounded metrics in order | evaluate([1, 1, 1, 0, 0], [1, 1, 0, 1, 1]) == {"accuracy": 0.4, "precision": 0.5, "recall": 0.667, "f1": 0.571} and list(evaluate([1], [1])) == ["accuracy", "precision", "recall", "f1"]
expr | Requirement 8: evaluate() avoids dividing by zero | evaluate([1, 0], [0, 0]) == {"accuracy": 0.5, "precision": 0.0, "recall": 0.0, "f1": 0.0}
nocode | Requirement 9: the scaler is never fitted on the test set | /fit_scaler\(\s*X_test/
nocode | Requirement 9: the report is computed, not hard-coded | /["']accuracy:\s*0\.\d|["']f1:\s*0\.\d/
output | Requirement 9: prints the pipeline report | train: 15 test: 5\naccuracy: 0.8\nprecision: 0.75\nrecall: 1.0\nf1: 0.857
