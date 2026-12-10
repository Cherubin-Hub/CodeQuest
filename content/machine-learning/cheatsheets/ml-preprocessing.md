## Preprocessing Features
- Mean `sum(xs) / n`; population variance `sum((x - m) ** 2) / n`; std is `variance ** 0.5`.
- **Standardize**: `(x - mean) / std` gives mean 0 and std 1 (`StandardScaler`).
- **Min-max**: `(x - min) / (max - min)` maps to 0-1 (`MinMaxScaler`).
- Guard constant columns (std or range of 0) by returning `0.0`.
- **One-hot**: one 0/1 column per sorted category; unseen categories become all zeros (`OneHotEncoder(handle_unknown="ignore")`, `pd.get_dummies`).
- **Fit on train only**, then transform both train and test; fitting on all the data is leakage.
