---
title: Gini Impurity
kind: theory_practice
xp: 10
---
=== theory
**Decision trees** classify by asking yes/no questions: "is age <= 30?", then "is income > 50k?"... To choose a good question, the tree needs to measure how **mixed** a group of labels is. The most common measure is **Gini impurity**:

```python
gini = 1 - sum(p ** 2 for p in class_proportions)
```

- A **pure** group (all one class) has Gini `0`.
- A 50/50 mix of two classes has Gini `0.5`, the worst possible for two classes.

```python
# ["yes", "yes", "yes", "no"]: p(yes) = 0.75, p(no) = 0.25
# gini = 1 - (0.75**2 + 0.25**2) = 1 - 0.625 = 0.375
```

A question splits a group into a **left** and a **right** group. Its quality is the **weighted** Gini of the two sides, weighted by how many rows each side gets:

```python
weighted = (len(left) * gini(left) + len(right) * gini(right)) / (len(left) + len(right))
```

The best question is the one with the **lowest** weighted Gini: it produces the purest groups.

> scikit-learn: `DecisionTreeClassifier(criterion="gini")` (the default) uses exactly this score.
=== task
1. Write `gini(labels)`. An empty list has impurity `0.0`.
2. Write `weighted_gini(left, right)`.
3. Print, rounded to 3 decimals: the Gini of `parent`, the weighted Gini of split A, and of split B, then `best: A` or `best: B` (chosen with code):

```
0.5
0.32
0.476
best: A
```
=== hint
Count each label (a dict or `Counter`), turn the counts into proportions by dividing by `len(labels)`, and subtract the sum of their squares from 1.
=== starter
parent = ["yes"] * 5 + ["no"] * 5
split_a = (["yes", "yes", "yes", "yes", "no"], ["yes", "no", "no", "no", "no"])
split_b = (["yes", "yes", "no"], ["yes", "yes", "yes", "no", "no", "no", "no"])


def gini(labels):
    pass


def weighted_gini(left, right):
    pass


# print the three impurities and the best split
=== solution
from collections import Counter

parent = ["yes"] * 5 + ["no"] * 5
split_a = (["yes", "yes", "yes", "yes", "no"], ["yes", "no", "no", "no", "no"])
split_b = (["yes", "yes", "no"], ["yes", "yes", "yes", "no", "no", "no", "no"])


def gini(labels):
    if not labels:
        return 0.0
    n = len(labels)
    return 1 - sum((count / n) ** 2 for count in Counter(labels).values())


def weighted_gini(left, right):
    n = len(left) + len(right)
    return (len(left) * gini(left) + len(right) * gini(right)) / n


score_a = weighted_gini(*split_a)
score_b = weighted_gini(*split_b)
print(round(gini(parent), 3))
print(round(score_a, 3))
print(round(score_b, 3))
print("best: A" if score_a < score_b else "best: B")
=== tests
expr | gini() of a pure group is 0 | gini(["a", "a", "a"]) == 0 and gini([]) == 0
expr | gini() of a 50/50 mix is 0.5 | abs(gini([1, 0, 1, 0]) - 0.5) < 1e-9
expr | gini() handles more than two classes | abs(gini(["a", "a", "a", "b"]) - 0.375) < 1e-9 and abs(gini(["a", "b", "c"]) - 2 / 3) < 1e-9
expr | weighted_gini() weights each side by its size | abs(weighted_gini(["a", "a"], ["a", "b", "b", "a"]) - (2 * 0 + 4 * 0.5) / 6) < 1e-9
output | Prints the impurities and the winner | 0.5\n0.32\n0.476\nbest: A
nocode | Picks the winner with code | /print\(\s*["']best:\s*A["']\s*\)/
