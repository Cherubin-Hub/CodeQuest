## Overfitting, Validation, and Responsible ML
- **Underfitting**: bad on train and test. **Overfitting**: great on train, much worse on test.
- Fix overfitting with more data, a simpler model, or regularization.
- **k-fold CV**: `k` contiguous folds, the first `n % k` get an extra row; average the fold scores (`KFold`, `cross_val_score`).
- Tune hyperparameters with cross-validation, never with the test set.
- **Leakage**: target leaks, duplicate rows across splits, preprocessing fitted on all data, training on the future.
- A too-good-to-be-true score is a red flag.
- Responsible ML: check metrics and **selection rate per group**, watch the parity gap and proxy features, and document models.
