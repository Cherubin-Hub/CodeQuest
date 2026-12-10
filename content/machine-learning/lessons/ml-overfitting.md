---
title: Overfitting and Underfitting
kind: theory_practice
xp: 15
---
=== theory
The goal of ML is to do well on **new** data, called **generalization**. Two things go wrong:

- **Underfitting**: the model is too simple to capture the pattern. It does badly on the training data *and* the test data. (A straight line through data shaped like a U.)
- **Overfitting**: the model is so flexible it memorises the training data, **noise included**. It looks brilliant on training data but does much worse on the test data. (A wiggly curve through every single point.)

The tell-tale sign is the **gap** between scores:

| train score | test score | diagnosis |
|---|---|---|
| low | low | underfitting |
| high | much lower | overfitting |
| good | close to train | good fit |

Fixes: for underfitting, use a more flexible model or better features. For overfitting, use more data, a simpler model, or **regularization** (penalising extreme weights). For k-NN, `k=1` tends to overfit and a huge `k` underfits.

> In scikit-learn you compare `model.score(X_train, y_train)` with `model.score(X_test, y_test)`.
=== task
Three models are given as prediction functions: a **memorizer** (a lookup table of the training rows), a simple **threshold rule**, and a model that **always predicts 0**.

1. Write `accuracy(y_true, y_pred)`.
2. Write `diagnose(train_score, test_score)` that returns:
   - `"underfitting"` if `train_score < 0.6`,
   - otherwise `"overfitting"` if `train_score - test_score > 0.15`,
   - otherwise `"good fit"`.
3. For each model in `models`, print `name: train <acc> test <acc> -> <diagnosis>` with accuracies rounded to 2 decimals:

```
memorizer: train 1.0 test 0.6 -> overfitting
threshold: train 0.67 test 1.0 -> good fit
always zero: train 0.5 test 0.6 -> underfitting
```
=== hint
Loop with `for name, predict in models.items():`, then build `train_pred = [predict(x) for x in X_train]` and the same for the test set.
=== starter
X_train = [1, 2, 3, 4, 5, 6]
y_train = [0, 0, 1, 0, 1, 1]   # rows 3 and 4 are noisy
X_test = [1.5, 2.5, 3.5, 4.5, 5.5]
y_test = [0, 0, 0, 1, 1]

table = dict(zip(X_train, y_train))
models = {
    "memorizer": lambda x: table.get(x, 0),
    "threshold": lambda x: 1 if x >= 4 else 0,
    "always zero": lambda x: 0,
}


def accuracy(y_true, y_pred):
    pass


def diagnose(train_score, test_score):
    pass


# print one line per model
=== solution
X_train = [1, 2, 3, 4, 5, 6]
y_train = [0, 0, 1, 0, 1, 1]   # rows 3 and 4 are noisy
X_test = [1.5, 2.5, 3.5, 4.5, 5.5]
y_test = [0, 0, 0, 1, 1]

table = dict(zip(X_train, y_train))
models = {
    "memorizer": lambda x: table.get(x, 0),
    "threshold": lambda x: 1 if x >= 4 else 0,
    "always zero": lambda x: 0,
}


def accuracy(y_true, y_pred):
    return sum(1 for t, p in zip(y_true, y_pred) if t == p) / len(y_true)


def diagnose(train_score, test_score):
    if train_score < 0.6:
        return "underfitting"
    if train_score - test_score > 0.15:
        return "overfitting"
    return "good fit"


for name, predict in models.items():
    train_acc = accuracy(y_train, [predict(x) for x in X_train])
    test_acc = accuracy(y_test, [predict(x) for x in X_test])
    print(f"{name}: train {round(train_acc, 2)} test {round(test_acc, 2)} -> {diagnose(train_acc, test_acc)}")
=== tests
expr | accuracy() is the fraction of matches | accuracy([1, 0, 1], [1, 1, 1]) == 2 / 3
expr | diagnose() spots underfitting | diagnose(0.55, 0.5) == "underfitting" and diagnose(0.4, 0.9) == "underfitting"
expr | diagnose() spots overfitting | diagnose(0.99, 0.7) == "overfitting" and diagnose(0.9, 0.74) == "overfitting"
expr | diagnose() recognises a good fit | diagnose(0.85, 0.8) == "good fit" and diagnose(0.7, 0.9) == "good fit"
output | Prints the diagnosis of every model | memorizer: train 1.0 test 0.6 -> overfitting\nthreshold: train 0.67 test 1.0 -> good fit\nalways zero: train 0.5 test 0.6 -> underfitting
