## Datasets and Splitting
- Datasets here are lists of dicts; a column is `[row[key] for row in rows]`.
- Count classes with `counts[v] = counts.get(v, 0) + 1` (pandas: `value_counts()`).
- Hold out a **test set** (20-30%) that is used only once, at the end.
- Shuffle a **copy** with `random.Random(seed).shuffle(...)` so the split is reproducible.
- Drop rows with missing values: `[r for r in rows if None not in r.values()]` (pandas: `dropna()`).
- Split rows first, then build `X`/`y`, so features and labels stay aligned.
- scikit-learn: `train_test_split(X, y, test_size=0.2, random_state=42)`.
