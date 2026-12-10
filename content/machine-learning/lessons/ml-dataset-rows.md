---
title: Datasets as Lists of Dicts
kind: theory_practice
xp: 10
---
=== theory
Before training anything, data scientists **explore** the data. Two questions come first:

1. What does one **column** look like (its values, smallest, largest)?
2. How many examples of each **class** are there? If 95% of rows are one class, that changes everything later.

With a list of dictionaries, a column is just one key read from every row:

```python
rows = [{"age": 31, "bought": "yes"}, {"age": 22, "bought": "no"}]
ages = [row["age"] for row in rows]   # [31, 22]
```

Counting classes is a dictionary of counters:

```python
counts = {}
for row in rows:
    label = row["bought"]
    counts[label] = counts.get(label, 0) + 1
```

> pandas does both in one line: `df["age"]` and `df["bought"].value_counts()`.
=== task
Using the `flowers` dataset:

1. Write `column(rows, key)` that returns the list of `row[key]` for every row, in order.
2. Write `class_counts(rows, key)` that returns a dictionary mapping each distinct value of `key` to how many rows have it.
3. Print the smallest and largest `petal_length` as `petal_length: 1.4 to 5.9`.
4. Print `class_counts(flowers, "species")`.
=== hint
`column` is a list comprehension. In `class_counts`, use `counts.get(value, 0) + 1`. For step 3, call `min()` and `max()` on `column(flowers, "petal_length")` and use an f-string.
=== starter
flowers = [
    {"petal_length": 1.4, "petal_width": 0.2, "species": "setosa"},
    {"petal_length": 4.7, "petal_width": 1.4, "species": "versicolor"},
    {"petal_length": 5.9, "petal_width": 2.1, "species": "virginica"},
    {"petal_length": 1.5, "petal_width": 0.3, "species": "setosa"},
    {"petal_length": 4.5, "petal_width": 1.5, "species": "versicolor"},
    {"petal_length": 1.6, "petal_width": 0.2, "species": "setosa"},
]


def column(rows, key):
    pass


def class_counts(rows, key):
    pass


# print the petal_length range and the class counts
=== solution
flowers = [
    {"petal_length": 1.4, "petal_width": 0.2, "species": "setosa"},
    {"petal_length": 4.7, "petal_width": 1.4, "species": "versicolor"},
    {"petal_length": 5.9, "petal_width": 2.1, "species": "virginica"},
    {"petal_length": 1.5, "petal_width": 0.3, "species": "setosa"},
    {"petal_length": 4.5, "petal_width": 1.5, "species": "versicolor"},
    {"petal_length": 1.6, "petal_width": 0.2, "species": "setosa"},
]


def column(rows, key):
    return [row[key] for row in rows]


def class_counts(rows, key):
    counts = {}
    for row in rows:
        value = row[key]
        counts[value] = counts.get(value, 0) + 1
    return counts


lengths = column(flowers, "petal_length")
print(f"petal_length: {min(lengths)} to {max(lengths)}")
print(class_counts(flowers, "species"))
=== tests
expr | column() reads one key from every row | column([{"a": 3}, {"a": 1}, {"a": 2}], "a") == [3, 1, 2]
expr | class_counts() counts each distinct value | class_counts([{"c": "x"}, {"c": "y"}, {"c": "x"}], "c") == {"x": 2, "y": 1}
expr | class_counts() of no rows is empty | class_counts([], "c") == {}
output | Prints the range and the counts | petal_length: 1.4 to 5.9\n{'setosa': 3, 'versicolor': 2, 'virginica': 1}
