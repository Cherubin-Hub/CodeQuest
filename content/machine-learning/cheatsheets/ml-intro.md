## Introduction to Machine Learning
- ML learns rules from **examples** instead of hand-written `if` statements; the result is a **model**.
- **Supervised** learning has labels: **regression** predicts numbers, **classification** predicts categories.
- **Unsupervised** learning has no labels, e.g. clustering similar rows.
- **Features** `X` (inputs, one list per row) and **label** `y` (answers); row `i` of `X` goes with `y[i]`.
- **Training** (`fit`) learns parameters; **inference** (`predict`) applies them to new rows.
- Learned attributes end in `_` (`mean_`, `coef_`); a **baseline** (mean or majority class) is the score to beat.
- pandas: `X = df[["a", "b"]]`, `y = df["label"]`; scikit-learn: `DummyClassifier`, `DummyRegressor`.
