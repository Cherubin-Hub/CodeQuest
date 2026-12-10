---
title: Challenge: Customer Segmentation
kind: mastery
xp: 25
gems: 5
---
=== theory
A shop wants to understand its customers without any labels: who are the big spenders, who visits often, who rarely comes? That's a job for **clustering**.

A realistic segmentation pipeline:

1. **Standardize** every feature column, because spend (hundreds) would otherwise drown out visits (tens) in the distance.
2. Run **k-means** on the scaled data.
3. Measure how tight the clusters are with the **inertia**: the sum of squared distances from each point to its centroid. Lower is tighter. (Plotting inertia for `k = 1, 2, 3...` and looking for the "elbow" is a common way to choose `k`.)
4. **Describe** each cluster in the **original units** so humans can name the segments.

> scikit-learn: `make_pipeline(StandardScaler(), KMeans(n_clusters=3))`; a fitted `KMeans` exposes `inertia_`.
=== task
Write:

1. `standardize_columns(X)`: returns a new 2-D list where every column is standardized (z-scores with the population std). No column is constant.
2. `kmeans(points, centroids, iterations)`: assign each point to the nearest centroid (ties go to the lower index), move each centroid to the mean of its points (an empty cluster keeps its centroid), repeat `iterations` times, and return `(centroids, labels)` with labels for the **final** centroids.
3. `inertia(points, centroids, labels)`: the sum of **squared** Euclidean distances from each point to its own centroid.
4. `summarize(rows, labels, k)`: returns one list per cluster `[size, mean_spend, mean_visits]`, using the **original** `rows`, with means rounded to 1 decimal.

Then standardize `customers`, start k-means from the scaled points at indices 0, 3 and 6, run 10 iterations, and print each cluster summary on its own line followed by the inertia rounded to 2 decimals:

```
[3, 223.3, 2.3]
[3, 810.0, 11.0]
[3, 500.0, 20.3]
inertia: 0.21
```
=== hint
Build the columns with `[row[j] for row in X]`, compute each column's mean and std once, then rebuild the rows. Reuse your `assign`/`update` ideas from the last lesson inside `kmeans`. In `summarize`, pick the original rows with `[r for r, l in zip(rows, labels) if l == i]`.
=== starter
customers = [
    [200, 2], [220, 3], [250, 2],
    [800, 10], [850, 12], [780, 11],
    [500, 20], [520, 22], [480, 19],
]


def standardize_columns(X):
    pass


def kmeans(points, centroids, iterations):
    pass


def inertia(points, centroids, labels):
    pass


def summarize(rows, labels, k):
    pass


# standardize, cluster from indices 0, 3, 6 for 10 iterations, then report
=== solution
customers = [
    [200, 2], [220, 3], [250, 2],
    [800, 10], [850, 12], [780, 11],
    [500, 20], [520, 22], [480, 19],
]


def standardize_columns(X):
    stats = []
    for j in range(len(X[0])):
        col = [row[j] for row in X]
        m = sum(col) / len(col)
        s = (sum((v - m) ** 2 for v in col) / len(col)) ** 0.5
        stats.append((m, s))
    return [[(v - m) / s for v, (m, s) in zip(row, stats)] for row in X]


def squared_distance(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def assign(points, centroids):
    return [min(range(len(centroids)), key=lambda i: squared_distance(p, centroids[i])) for p in points]


def kmeans(points, centroids, iterations):
    for _ in range(iterations):
        labels = assign(points, centroids)
        new = []
        for i, old in enumerate(centroids):
            members = [p for p, l in zip(points, labels) if l == i]
            if members:
                new.append([sum(p[j] for p in members) / len(members) for j in range(len(old))])
            else:
                new.append(old)
        centroids = new
    return centroids, assign(points, centroids)


def inertia(points, centroids, labels):
    return sum(squared_distance(p, centroids[l]) for p, l in zip(points, labels))


def summarize(rows, labels, k):
    summary = []
    for i in range(k):
        members = [r for r, l in zip(rows, labels) if l == i]
        n = len(members)
        summary.append([n, round(sum(r[0] for r in members) / n, 1), round(sum(r[1] for r in members) / n, 1)])
    return summary


scaled = standardize_columns(customers)
centroids, labels = kmeans(scaled, [scaled[0], scaled[3], scaled[6]], 10)
for line in summarize(customers, labels, 3):
    print(line)
print("inertia:", round(inertia(scaled, centroids, labels), 2))
=== tests
expr | standardize_columns() gives every column mean 0 and std 1 | (lambda Z: all(abs(sum(r[j] for r in Z) / 3) < 1e-9 and abs(sum(r[j] ** 2 for r in Z) / 3 - 1) < 1e-9 for j in range(2)))(standardize_columns([[1, 10], [2, 30], [6, 20]]))
expr | standardize_columns() keeps the table shape | (lambda Z: len(Z) == 4 and all(len(r) == 3 for r in Z))(standardize_columns([[1, 2, 3], [4, 5, 6], [7, 8, 10], [0, 1, 1]]))
expr | kmeans() separates two obvious groups | kmeans([[0], [1], [10], [11]], [[0], [1]], 3) == ([[0.5], [10.5]], [0, 0, 1, 1])
expr | kmeans() keeps the centroid of an empty cluster | kmeans([[1], [3]], [[2], [50]], 2) == ([[2.0], [50]], [0, 0])
expr | inertia() sums squared distances to each point's centroid | inertia([[0, 0], [3, 4], [10, 0]], [[0, 0], [10, 1]], [0, 0, 1]) == 26
expr | summarize() describes clusters in original units | summarize([[10, 1], [20, 3], [100, 7]], [0, 0, 1], 2) == [[2, 15.0, 2.0], [1, 100.0, 7.0]]
output | Prints the segment report | [3, 223.3, 2.3]\n[3, 810.0, 11.0]\n[3, 500.0, 20.3]\ninertia: 0.21
