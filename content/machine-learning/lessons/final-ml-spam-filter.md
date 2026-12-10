---
title: Final Challenge: Bag-of-Words Spam Filter
kind: mastery
xp: 25
gems: 5
---
=== theory
Text has to become numbers before a model can use it. The simplest way is a **bag of words**: pick a vocabulary, then describe each message by how many times each vocabulary word appears (word order is thrown away, hence "bag").

```python
vocab = ["free", "win", "meeting"]
# "Win a FREE prize, free!"  ->  [2, 1, 0]
```

A neat classifier for this is the **nearest centroid** classifier: average the vectors of each class to get one centroid per class (a "typical spam" and a "typical ham"), then label a new message with the class whose centroid is closest. It's like k-means with labels, or k-NN against just one representative per class.

> scikit-learn: `CountVectorizer(vocabulary=vocab).fit_transform(texts)` builds the vectors, and `NearestCentroid()` is the classifier.
=== task
Write:

1. `tokenize(text)`: lowercases the text, removes the characters `!`, `.`, `,` and `?`, and splits on whitespace.
2. `vectorize(text, vocab)`: returns the count of each vocabulary word in `tokenize(text)`, in vocabulary order.
3. `fit_centroids(X, y)`: returns a dictionary `{label: centroid}`, where each centroid is the mean vector (a list) of that label's rows.
4. `predict(x, centroids)`: returns the label of the nearest centroid (Euclidean distance). Check labels in **sorted** order and only switch on a **strictly** smaller distance.

Then train on `train_texts`/`train_labels`, predict every text in `test_texts`, and print the predictions and the accuracy against `test_labels`:

```
['spam', 'ham', 'spam', 'ham']
accuracy: 1.0
```
=== hint
For `tokenize`, loop over `"!.,?"` and `text = text.replace(ch, "")`, then `text.lower().split()`. In `vectorize`, `tokens.count(word)` for each word. In `fit_centroids`, group rows with `setdefault`, then average each column.
=== starter
vocab = ["free", "win", "prize", "meeting", "project", "lunch"]

train_texts = [
    "Win a FREE prize now!",
    "Free free free, claim your prize",
    "You win! Free entry",
    "Project meeting moved to Monday",
    "Lunch after the project review?",
    "Can we skip the meeting, and get lunch.",
]
train_labels = ["spam", "spam", "spam", "ham", "ham", "ham"]
test_texts = ["Claim your free prize", "Meeting notes for the project", "WIN WIN win", "lunch?"]
test_labels = ["spam", "ham", "spam", "ham"]


def tokenize(text):
    pass


def vectorize(text, vocab):
    pass


def fit_centroids(X, y):
    pass


def predict(x, centroids):
    pass


# train, predict the test texts, print predictions and accuracy
=== solution
vocab = ["free", "win", "prize", "meeting", "project", "lunch"]

train_texts = [
    "Win a FREE prize now!",
    "Free free free, claim your prize",
    "You win! Free entry",
    "Project meeting moved to Monday",
    "Lunch after the project review?",
    "Can we skip the meeting, and get lunch.",
]
train_labels = ["spam", "spam", "spam", "ham", "ham", "ham"]
test_texts = ["Claim your free prize", "Meeting notes for the project", "WIN WIN win", "lunch?"]
test_labels = ["spam", "ham", "spam", "ham"]


def tokenize(text):
    for ch in "!.,?":
        text = text.replace(ch, "")
    return text.lower().split()


def vectorize(text, vocab):
    tokens = tokenize(text)
    return [tokens.count(word) for word in vocab]


def fit_centroids(X, y):
    groups = {}
    for row, label in zip(X, y):
        groups.setdefault(label, []).append(row)
    centroids = {}
    for label, rows in groups.items():
        centroids[label] = [sum(r[j] for r in rows) / len(rows) for j in range(len(rows[0]))]
    return centroids


def predict(x, centroids):
    best_label, best_dist = None, None
    for label in sorted(centroids):
        d = sum((a - b) ** 2 for a, b in zip(x, centroids[label])) ** 0.5
        if best_dist is None or d < best_dist:
            best_label, best_dist = label, d
    return best_label


X_train = [vectorize(t, vocab) for t in train_texts]
centroids = fit_centroids(X_train, train_labels)
preds = [predict(vectorize(t, vocab), centroids) for t in test_texts]
correct = sum(1 for p, t in zip(preds, test_labels) if p == t)
print(preds)
print("accuracy:", correct / len(test_labels))
=== tests
expr | tokenize() lowercases and strips punctuation | tokenize("Hello, WORLD! Ok?") == ["hello", "world", "ok"]
expr | vectorize() counts vocabulary words in order | vectorize("Free FREE win, free?", ["win", "free", "lunch"]) == [1, 3, 0]
expr | fit_centroids() averages each class | fit_centroids([[0, 2], [2, 4], [9, 9]], ["a", "a", "b"]) == {"a": [1.0, 3.0], "b": [9.0, 9.0]}
expr | predict() picks the nearest centroid | predict([1, 1], {"x": [0, 0], "y": [5, 5]}) == "x" and predict([4, 4], {"x": [0, 0], "y": [5, 5]}) == "y"
expr | predict() breaks ties by sorted label | predict([1], {"b": [0], "a": [2]}) == "a"
output | Prints the predictions and accuracy | ['spam', 'ham', 'spam', 'ham']\naccuracy: 1.0
