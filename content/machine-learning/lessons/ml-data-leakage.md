---
title: Data Leakage
kind: theory_practice
xp: 15
---
=== theory
**Data leakage** happens when information that won't be available at prediction time sneaks into training. The model then looks great in testing and **fails in production**. It's one of the most common and expensive ML bugs. Classic forms:

1. **Target leakage**: a feature that is really a consequence of the label. Predicting "has pneumonia" with a feature "took antibiotics" works perfectly in the data, but at diagnosis time nobody has taken them yet.
2. **Train/test contamination**: the same (or duplicated) rows in both sets, so the model is tested on answers it has seen.
3. **Preprocessing leakage**: fitting a scaler or encoder on all the data before splitting (you fixed this in the preprocessing recap).
4. **Time leakage**: training on the future to predict the past. For time series, split by date, not randomly.

Red flags: a test score that seems **too good to be true**, or a single feature that predicts the label almost perfectly.

> scikit-learn's `Pipeline` helps with form 3: the scaler inside the pipeline is refitted on each training fold during cross-validation. `df.duplicated()` in pandas helps find form 2.
=== task
1. Write `suspicious_features(rows, label_key)` that returns a **sorted** list of the feature names (every key except `label_key`) whose value **equals the label in every row**. These are probably target leaks.
2. Write `overlap_count(train, test)` that returns how many rows of `test` also appear (exactly, as the same dictionary) in `train`.
3. Print both results for `patients` and the given split:

```
['antibiotics']
overlap: 2
```
=== hint
For each key in `rows[0]` other than the label, check `all(row[key] == row[label_key] for row in rows)`. For the overlap, `sum(1 for row in test if row in train)` works because dictionaries compare by content.
=== starter
patients = [
    {"age": 34, "fever": 1, "antibiotics": 1, "pneumonia": 1},
    {"age": 51, "fever": 0, "antibiotics": 0, "pneumonia": 0},
    {"age": 29, "fever": 1, "antibiotics": 0, "pneumonia": 0},
    {"age": 62, "fever": 1, "antibiotics": 1, "pneumonia": 1},
    {"age": 45, "fever": 0, "antibiotics": 0, "pneumonia": 0},
]

train = patients[:4]
test = [patients[1], {"age": 70, "fever": 1, "antibiotics": 1, "pneumonia": 1}, patients[3]]


def suspicious_features(rows, label_key):
    pass


def overlap_count(train, test):
    pass


# print the suspicious features and the overlap
=== solution
patients = [
    {"age": 34, "fever": 1, "antibiotics": 1, "pneumonia": 1},
    {"age": 51, "fever": 0, "antibiotics": 0, "pneumonia": 0},
    {"age": 29, "fever": 1, "antibiotics": 0, "pneumonia": 0},
    {"age": 62, "fever": 1, "antibiotics": 1, "pneumonia": 1},
    {"age": 45, "fever": 0, "antibiotics": 0, "pneumonia": 0},
]

train = patients[:4]
test = [patients[1], {"age": 70, "fever": 1, "antibiotics": 1, "pneumonia": 1}, patients[3]]


def suspicious_features(rows, label_key):
    found = []
    for key in rows[0]:
        if key == label_key:
            continue
        if all(row[key] == row[label_key] for row in rows):
            found.append(key)
    return sorted(found)


def overlap_count(train, test):
    return sum(1 for row in test if row in train)


print(suspicious_features(patients, "pneumonia"))
print("overlap:", overlap_count(train, test))
=== tests
expr | suspicious_features() finds features that copy the label | suspicious_features([{"a": 1, "b": 0, "y": 1}, {"a": 0, "b": 0, "y": 0}], "y") == ["a"]
expr | suspicious_features() returns sorted names and ignores the label itself | suspicious_features([{"z": 1, "m": 1, "y": 1}, {"z": 0, "m": 0, "y": 0}], "y") == ["m", "z"]
expr | suspicious_features() returns [] when nothing leaks | suspicious_features([{"a": 1, "y": 0}, {"a": 1, "y": 1}], "y") == []
expr | overlap_count() counts test rows also in train | overlap_count([{"a": 1}, {"a": 2}], [{"a": 2}, {"a": 3}, {"a": 1}]) == 2 and overlap_count([{"a": 1}], [{"a": 9}]) == 0
output | Prints the leak report | ['antibiotics']\noverlap: 2
