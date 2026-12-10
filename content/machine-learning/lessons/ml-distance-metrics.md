---
title: Distance Metrics
kind: theory_practice
xp: 10
---
=== theory
Many ML methods rest on one idea: **similar rows are close together**. To use it we need a way to measure how far apart two rows of features are.

**Euclidean distance** is the straight-line distance, Pythagoras in any number of dimensions:

```python
# a = [1, 2], b = [4, 6]
# sqrt((4-1)**2 + (6-2)**2) = sqrt(9 + 16) = 5.0
```

**Manhattan distance** adds up the absolute differences, like walking city blocks:

```python
# |4-1| + |6-2| = 3 + 4 = 7
```

Both work for any number of features, as long as both rows have the same length. `zip(a, b)` walks the two rows side by side.

Distances are why **scaling matters**: if one feature is in grams (hundreds) and another is a 1-10 rating, the grams will swamp the distance.

> Python has `math.dist(a, b)` for Euclidean distance; scikit-learn models take `metric="euclidean"` or `metric="manhattan"`.
=== task
Without `math.dist`, write:

1. `euclidean(a, b)`: the straight-line distance between two equal-length lists.
2. `manhattan(a, b)`: the sum of absolute differences.

Then print `euclidean(p, q)` and `manhattan(p, q)` for the given points, separated by a space.
=== hint
`sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5` and `sum(abs(x - y) for x, y in zip(a, b))`.
=== starter
p = [1, 2, 3]
q = [4, 6, 3]


def euclidean(a, b):
    pass


def manhattan(a, b):
    pass


# print both distances between p and q
=== solution
p = [1, 2, 3]
q = [4, 6, 3]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def manhattan(a, b):
    return sum(abs(x - y) for x, y in zip(a, b))


print(euclidean(p, q), manhattan(p, q))
=== tests
nocode | Computes the distance yourself instead of using math.dist | /math\.dist|from\s+math\s+import[^\n]*\bdist\b/
expr | euclidean() is the straight-line distance | abs(euclidean([0, 0], [3, 4]) - 5) < 1e-9 and abs(euclidean([1, 1, 1], [2, 2, 2]) - 3 ** 0.5) < 1e-9
expr | euclidean() of a point with itself is 0 | euclidean([2, 7], [2, 7]) == 0
expr | manhattan() adds absolute differences | manhattan([0, 0], [3, -4]) == 7 and manhattan([5], [2]) == 3
output | Prints both distances | 5.0 7
