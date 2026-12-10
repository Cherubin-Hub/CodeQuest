## Distances and k-Nearest Neighbours
- Euclidean: `sum((a - b) ** 2 for a, b in zip(p, q)) ** 0.5`; Manhattan: `sum(abs(a - b) for a, b in zip(p, q))`.
- k-NN: training = remember the rows; predicting = take the `k` closest rows and let them vote.
- Sort `(distance, label)` pairs, then `Counter(labels).most_common(1)[0][0]`.
- `k` is a **hyperparameter**: small `k` is noisy, large `k` is too smooth; an odd `k` avoids two-class ties.
- Distances need **scaled** features, or big-unit columns dominate.
- scikit-learn: `KNeighborsClassifier(n_neighbors=3)`, `make_pipeline(MinMaxScaler(), KNeighborsClassifier())`.
