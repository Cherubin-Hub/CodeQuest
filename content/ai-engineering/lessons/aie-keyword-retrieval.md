---
title: Keyword Retrieval
kind: theory_practice
xp: 10
---
=== theory
Retrieval means: given a question, find the chunks most likely to contain the answer. Big systems use embeddings and vector databases, but **keyword scoring** is a surprisingly strong, fully transparent baseline, and you can build it in a few lines.

1. **Tokenize**: lowercase the text, keep only words, and drop **stop words** ("the", "is", "how", ...) that appear everywhere and carry no meaning.
2. **Score**: for each chunk, count how many times the question's terms appear in it.
3. **Rank**: sort by score (highest first), keep the top `k`, and drop chunks that scored 0, since they share nothing with the question.

```python
import re
words = re.findall(r"[a-z0-9]+", text.lower())
```

Ties should keep the documents' original order, so results are stable. Python's `sorted` is **stable**, so sorting by `-score` does that for free.
=== task
1. `tokenize(text)`: lowercase words (`re.findall(r"[a-z0-9]+", ...)`) without any word in `STOP_WORDS`.
2. `score(query, doc)`: for each **distinct** term in `tokenize(query)`, add how many times it appears in `tokenize(doc)`.
3. `retrieve(query, docs, k=2)`: the top `k` docs by score, highest first, ties in original order, excluding docs with score 0.
4. Print each result of `retrieve("How many days of leave do I get?", DOCS)` on its own line.

Expected output:

```
Employees get 25 days of paid leave per year.
Leave requests must be approved by your manager.
```
=== hint
`ranked = sorted(docs, key=lambda d: -score(query, d))`, then `[d for d in ranked if score(query, d) > 0][:k]`.
=== starter
import re

STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "many", "of", "to", "my", "get", "by", "per", "up", "be", "must", "your"}
DOCS = [
    "Remote work is allowed three times a week.",
    "Employees get 25 days of paid leave per year.",
    "Expense reports are due by the 5th of each month.",
    "Leave requests must be approved by your manager.",
]


def tokenize(text):
    return text.split()


def score(query, doc):
    pass


def retrieve(query, docs, k=2):
    pass


for doc in retrieve("How many days of leave do I get?", DOCS):
    print(doc)
=== solution
import re

STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "many", "of", "to", "my", "get", "by", "per", "up", "be", "must", "your"}
DOCS = [
    "Remote work is allowed three times a week.",
    "Employees get 25 days of paid leave per year.",
    "Expense reports are due by the 5th of each month.",
    "Leave requests must be approved by your manager.",
]


def tokenize(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP_WORDS]


def score(query, doc):
    doc_words = tokenize(doc)
    return sum(doc_words.count(term) for term in set(tokenize(query)))


def retrieve(query, docs, k=2):
    ranked = sorted(docs, key=lambda d: -score(query, d))
    return [d for d in ranked if score(query, d) > 0][:k]


for doc in retrieve("How many days of leave do I get?", DOCS):
    print(doc)
=== tests
output | Finds the two leave documents | Employees get 25 days of paid leave per year.\nLeave requests must be approved by your manager.
expr | tokenize lowercases and drops stop words | tokenize("How do I get PAID leave?") == ["paid", "leave"]
expr | score counts each distinct query term's occurrences | score("leave leave", "Leave is leave.") == 2 and score("sick days", "days and days") == 2
expr | Zero-score docs are excluded | retrieve("expense", DOCS, k=3) == ["Expense reports are due by the 5th of each month."] and retrieve("pizza", DOCS) == []
expr | Ties keep the original order | retrieve("cat", ["a cat", "the dog", "cat here", "cat cat"], k=3) == ["cat cat", "a cat", "cat here"]
