## Final Project: Student Pass Predictor
- Pipeline: **split -> scale -> train -> predict -> evaluate -> report**.
- Seeded split of a shuffled copy, then build `X`/`y` for each set.
- Fit the standard scaler on the training features only and transform both sets.
- Multi-feature logistic regression with gradient descent: `w[j] -= lr * mean(error * x[j])`, `b -= lr * mean(error)`.
- Threshold the probabilities and report accuracy, precision, recall and F1.
- scikit-learn: `make_pipeline(StandardScaler(), LogisticRegression())` plus `classification_report`.
