## Decision Stumps and k-Means
- **Gini** = `1 - sum(p ** 2)`: 0 is pure, 0.5 is a 50/50 two-class mix.
- Split quality = weighted Gini `(nL * gL + nR * gR) / n`; lower is better.
- **Stump**: try each threshold `x <= t`, keep the lowest weighted Gini, predict the majority label on each side (`DecisionTreeClassifier(max_depth=1)`).
- **k-means**: repeat "assign each point to the nearest centroid" and "move centroids to their cluster means"; empty clusters keep their centroid.
- **Inertia** = sum of squared distances to each point's centroid; the "elbow" helps choose `k`.
- Standardize before clustering; scikit-learn: `KMeans(n_clusters=3, n_init=10)`, `labels_`, `inertia_`.
