---
title: The Train/Test Split
kind: theory_practice
xp: 15
---
=== theory
A model that is graded on the same examples it learned from can simply **memorise** them. To find out how it does on data it has **never seen**, we hold some rows back:

- the **training set** (usually 70-80%) is used to fit the model,
- the **test set** (the rest) is used **only once**, at the end, to measure it.

Rows are often stored in some order (by date, by class...), so we **shuffle** first. Shuffling with a fixed **seed** makes the split reproducible: same seed, same split, every run.

```python
import random

data = [10, 20, 30, 40, 50]
shuffled = data[:]                 # copy, so the original isn't changed
random.Random(42).shuffle(shuffled)
```

`random.Random(42)` is a private random generator with its own seed, so it doesn't disturb any other randomness in your program.

> scikit-learn: `X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)`.
=== task
Write `train_test_split(rows, test_ratio, seed)`:

1. Copy `rows` and shuffle the copy with `random.Random(seed).shuffle(...)`. Don't change `rows` itself.
2. `n_test = int(len(rows) * test_ratio)`.
3. Return `(train, test)` where `test` is the **first** `n_test` shuffled rows and `train` is the rest.

Then split `samples` with `test_ratio=0.25` and `seed=1`, and print `train: 6 test: 2`, using `len()`.
=== hint
```python
shuffled = rows[:]
random.Random(seed).shuffle(shuffled)
n_test = int(len(rows) * test_ratio)
return shuffled[n_test:], shuffled[:n_test]
```
=== starter
import random

samples = [
    {"x": 1, "y": 0}, {"x": 2, "y": 0}, {"x": 3, "y": 1}, {"x": 4, "y": 1},
    {"x": 5, "y": 0}, {"x": 6, "y": 1}, {"x": 7, "y": 1}, {"x": 8, "y": 0},
]


def train_test_split(rows, test_ratio, seed):
    pass


# split samples and print the sizes
=== solution
import random

samples = [
    {"x": 1, "y": 0}, {"x": 2, "y": 0}, {"x": 3, "y": 1}, {"x": 4, "y": 1},
    {"x": 5, "y": 0}, {"x": 6, "y": 1}, {"x": 7, "y": 1}, {"x": 8, "y": 0},
]


def train_test_split(rows, test_ratio, seed):
    shuffled = rows[:]
    random.Random(seed).shuffle(shuffled)
    n_test = int(len(rows) * test_ratio)
    return shuffled[n_test:], shuffled[:n_test]


train, test = train_test_split(samples, 0.25, 1)
print("train:", len(train), "test:", len(test))
=== tests
expr | Returns the right sizes | (lambda tr, te: len(tr) == 8 and len(te) == 2)(*train_test_split(list(range(10)), 0.2, 0))
expr | Train and test together hold every row exactly once | (lambda tr, te: sorted(tr + te) == list(range(20)))(*train_test_split(list(range(20)), 0.3, 5))
expr | Shuffles the rows using the seed | train_test_split(list(range(10)), 0.3, 7)[1] == (lambda s: (random.Random(7).shuffle(s), s[:3])[1])(list(range(10)))
expr | The same seed gives the same split | train_test_split(list(range(30)), 0.2, 3) == train_test_split(list(range(30)), 0.2, 3)
expr | Does not change the original list | (lambda d: (train_test_split(d, 0.5, 1), d == [1, 2, 3, 4])[1])([1, 2, 3, 4])
output | Prints the sizes | train: 6 test: 2
