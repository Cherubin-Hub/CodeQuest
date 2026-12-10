---
title: k-Means Clustering
kind: theory_practice
xp: 15
---
=== theory
**k-means** is the classic **unsupervised** algorithm: no labels, just points, and the goal is to group them into `k` clusters of similar points. Each cluster is represented by its **centroid** (its centre point).

Starting from `k` initial centroids, repeat two steps:

1. **Assign**: put every point in the cluster of its **nearest** centroid.
2. **Update**: move every centroid to the **mean** of the points assigned to it.

```python
# mean of a cluster of 2-D points
cluster = [[1, 2], [3, 4]]
centroid = [sum(p[j] for p in cluster) / len(cluster) for j in range(2)]   # [2.0, 3.0]
```

Stop after a fixed number of iterations, or when the assignments stop changing. If a cluster ends up empty, a simple fix is to keep its old centroid.

k-means is sensitive to the starting centroids and to feature scales (it uses distances!), and you have to choose `k` yourself.

> scikit-learn: `KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)`; `labels_` holds the assignments and `cluster_centers_` the centroids.
=== task
`euclidean` is given. Write:

1. `assign(points, centroids)`: returns a list with the index of the nearest centroid for every point (on a tie, the lower index).
2. `update(points, labels, centroids)`: returns a new list of centroids, each the mean of its assigned points; a centroid with no points stays as it was.
3. `kmeans(points, centroids, iterations)`: repeats assign then update `iterations` times and returns `(centroids, labels)`, where `labels` is the assignment to the **final** centroids.

Then run 5 iterations starting from `start` and print the centroids (each coordinate rounded to 2 decimals) and the labels:

```
[[1.5, 1.5], [8.33, 8.33]]
[0, 0, 0, 0, 1, 1, 1]
```
=== hint
In `assign`, `min(range(len(centroids)), key=lambda i: euclidean(p, centroids[i]))` gives the nearest index (and `min` keeps the first on ties). In `update`, collect `members = [p for p, l in zip(points, labels) if l == i]` for each `i`. After the loop in `kmeans`, call `assign` once more for the final labels.
=== starter
points = [[1, 1], [1, 2], [2, 1], [2, 2], [8, 8], [8, 9], [9, 8]]
start = [[1, 1], [2, 2]]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def assign(points, centroids):
    pass


def update(points, labels, centroids):
    pass


def kmeans(points, centroids, iterations):
    pass


# run 5 iterations and print the rounded centroids and the labels
=== solution
points = [[1, 1], [1, 2], [2, 1], [2, 2], [8, 8], [8, 9], [9, 8]]
start = [[1, 1], [2, 2]]


def euclidean(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def assign(points, centroids):
    return [min(range(len(centroids)), key=lambda i: euclidean(p, centroids[i])) for p in points]


def update(points, labels, centroids):
    new = []
    for i, old in enumerate(centroids):
        members = [p for p, l in zip(points, labels) if l == i]
        if not members:
            new.append(old)
            continue
        new.append([sum(p[j] for p in members) / len(members) for j in range(len(old))])
    return new


def kmeans(points, centroids, iterations):
    for _ in range(iterations):
        labels = assign(points, centroids)
        centroids = update(points, labels, centroids)
    return centroids, assign(points, centroids)


centroids, labels = kmeans(points, start, 5)
print([[round(v, 2) for v in c] for c in centroids])
print(labels)
=== tests
expr | assign() picks the nearest centroid | assign([[0, 0], [10, 10], [4, 4]], [[1, 1], [9, 9]]) == [0, 1, 0]
expr | assign() breaks ties towards the lower index | assign([[5]], [[4], [6]]) == [0]
expr | update() moves centroids to the cluster means | update([[0, 0], [2, 2], [10, 10]], [0, 0, 1], [[5, 5], [5, 5]]) == [[1.0, 1.0], [10.0, 10.0]]
expr | update() keeps the old centroid of an empty cluster | update([[1], [3]], [0, 0], [[0], [7]]) == [[2.0], [7]]
expr | kmeans() separates two obvious groups | kmeans([[0], [1], [10], [11]], [[0], [1]], 3) == ([[0.5], [10.5]], [0, 0, 1, 1])
output | Prints the centroids and labels | [[1.5, 1.5], [8.33, 8.33]]\n[0, 0, 0, 0, 1, 1, 1]
