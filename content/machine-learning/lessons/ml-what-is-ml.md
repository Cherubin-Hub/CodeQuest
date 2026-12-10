---
title: What Is Machine Learning?
kind: theory_practice
xp: 10
---
=== theory
In normal programming **you** write the rules: `if temperature > 30: print("hot")`. In **machine learning (ML)** you give the computer **examples** and it works out the rules itself. The result of that learning is called a **model**.

There are two big families:

- **Supervised learning**: every example comes with the right answer, called the **label**. The model learns to map inputs to labels. Predicting a house price (a number) is **regression**; deciding "spam" or "not spam" (a category) is **classification**.
- **Unsupervised learning**: there are **no labels**. The model looks for structure on its own, for example grouping similar customers into clusters.

In this journey every dataset is plain Python: a list of rows, where each row is a dictionary.

```python
emails = [
    {"links": 7, "exclamations": 5, "label": "spam"},
    {"links": 0, "exclamations": 1, "label": "ham"},
]
```

Because these rows have a `"label"` key, this is a supervised dataset.

> In real projects you would load data with **pandas** (`pd.read_csv("emails.csv")`) and train models with **scikit-learn**. Those libraries aren't available in this in-browser Python, so we'll build every idea from scratch, then show the library version for reference.
=== task
1. Fill in the `answers` dictionary: set each value to `"supervised"` or `"unsupervised"`.
2. Write a function `is_supervised(rows)` that returns `True` if **every** row dictionary has a `"label"` key, otherwise `False`.

The program at the bottom prints both results.
=== hint
A problem is supervised when the examples come with the correct answer. For the function, loop over the rows and return `False` as soon as one has no `"label"` key (`"label" not in row`); return `True` after the loop. `all("label" in row for row in rows)` does the same in one line.
=== starter
answers = {
    "predict a house price from its size": "",
    "group shoppers by habits, no labels given": "",
    "flag spam using emails marked spam or ham": "",
    "find unusual network traffic with no labels": "",
}


def is_supervised(rows):
    # return True only if every row has a "label" key
    pass


emails = [
    {"links": 7, "exclamations": 5, "label": "spam"},
    {"links": 0, "exclamations": 1, "label": "ham"},
]
shoppers = [{"visits": 12, "spend": 340}, {"visits": 2, "spend": 15}]

print(list(answers.values()).count("supervised"))
print(is_supervised(emails), is_supervised(shoppers))
=== solution
answers = {
    "predict a house price from its size": "supervised",
    "group shoppers by habits, no labels given": "unsupervised",
    "flag spam using emails marked spam or ham": "supervised",
    "find unusual network traffic with no labels": "unsupervised",
}


def is_supervised(rows):
    # return True only if every row has a "label" key
    for row in rows:
        if "label" not in row:
            return False
    return True


emails = [
    {"links": 7, "exclamations": 5, "label": "spam"},
    {"links": 0, "exclamations": 1, "label": "ham"},
]
shoppers = [{"visits": 12, "spend": 340}, {"visits": 2, "spend": 15}]

print(list(answers.values()).count("supervised"))
print(is_supervised(emails), is_supervised(shoppers))
=== tests
expr | House prices and spam are supervised | answers["predict a house price from its size"] == "supervised" and answers["flag spam using emails marked spam or ham"] == "supervised"
expr | Grouping and anomaly hunting without labels are unsupervised | answers["group shoppers by habits, no labels given"] == "unsupervised" and answers["find unusual network traffic with no labels"] == "unsupervised"
expr | is_supervised() is True when every row has a label | is_supervised([{"x": 1, "label": 0}, {"x": 2, "label": 1}]) is True
expr | is_supervised() is False when any row is missing a label | is_supervised([{"x": 1, "label": 0}, {"x": 2}]) is False and is_supervised([{"x": 3}]) is False
output | Prints the summary | 2\nTrue False
