## Evaluating Classifiers
- **Accuracy** = correct / total.
- Confusion counts: TP, FP (false alarm), FN (miss), TN; scikit-learn's `confusion_matrix` is `[[TN, FP], [FN, TP]]`.
- **Precision** = TP / (TP + FP); **recall** = TP / (TP + FN); **F1** = 2PR / (P + R).
- Return `0.0` when a denominator is 0.
- On imbalanced data accuracy misleads: always predicting the majority class looks great.
- **Balanced accuracy** = mean of the per-class recalls; a one-class guesser scores 0.5.
- scikit-learn: `accuracy_score`, `precision_score`, `recall_score`, `f1_score`, `classification_report`.
