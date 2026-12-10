## Final Challenges
- **Bag of words**: count each vocabulary word in the tokenized text (`CountVectorizer`).
- **Nearest centroid**: average each class, predict the closest centroid (`NearestCentroid`).
- Tune the **decision threshold** on validation data by scanning candidates for the best F1.
- **Leave-one-out CV**: predict each row from all the others; use it to choose `k` for k-NN (`LeaveOneOut`, `GridSearchCV`).
- Break ties deterministically (sorted labels, the earlier or smaller candidate).
