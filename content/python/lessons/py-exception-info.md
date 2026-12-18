---
title: Reading the Exception
kind: theory_practice
---
=== theory
Add `as` and a name to an `except` line to get the exception object itself:

```python
try:
    laps = int("ten")
except ValueError as e:
    print("Problem:", e)
    print("Type:", type(e).__name__)
```

```
Problem: invalid literal for int() with base 10: 'ten'
Type: ValueError
```

- `str(e)` (or just putting `e` in `print` or an f-string) gives the **message**.
- `type(e).__name__` gives the exception's **name** as a string.

This is handy when one `except` catches several types and you want to report which one happened:

```python
roster = {"Mia": [7, 9]}
try:
    print(roster["Leo"][0])
except (KeyError, IndexError) as e:
    print(f"{type(e).__name__}: {e}")
```

```
KeyError: 'Leo'
```

Notice that a `KeyError`'s message is the missing key **with quotes** around it. An `IndexError` on a list says `list index out of range`.

The name `e` only exists inside its `except` block. Python deletes it when the block ends, so copy anything you need into another variable.
=== task
A board game club records each player's points per round.

Write a function `round_score(scores, name, round_text)` that converts `round_text` with `int()` and returns `scores[name][round_number - 1]` (rounds start at 1).

Catch `KeyError`, `IndexError` and `ValueError` in **one** `except` block using `as e`, and return `"<ExceptionName>: <message>"`.

The starter prints four calls. Expected output:

```
12
KeyError: 'Zed'
IndexError: list index out of range
ValueError: invalid literal for int() with base 10: 'two'
```
=== hint
`except (KeyError, IndexError, ValueError) as e:` then `return f"{type(e).__name__}: {e}"`.
=== starter
scores = {"Ana": [8, 12, 5], "Bo": [10, 4]}


def round_score(scores, name, round_text):
    # Your code here
    pass


print(round_score(scores, "Ana", "2"))
print(round_score(scores, "Zed", "1"))
print(round_score(scores, "Bo", "3"))
print(round_score(scores, "Ana", "two"))
=== solution
scores = {"Ana": [8, 12, 5], "Bo": [10, 4]}


def round_score(scores, name, round_text):
    try:
        round_number = int(round_text)
        return scores[name][round_number - 1]
    except (KeyError, IndexError, ValueError) as e:
        return f"{type(e).__name__}: {e}"


print(round_score(scores, "Ana", "2"))
print(round_score(scores, "Zed", "1"))
print(round_score(scores, "Bo", "3"))
print(round_score(scores, "Ana", "two"))
=== tests
expr | Returns the right round's points | round_score({"Kit": [3, 6, 9]}, "Kit", "3") == 9
expr | Reports a KeyError | round_score({"Kit": [3]}, "Max", "1") == "KeyError: 'Max'"
expr | Reports an IndexError | round_score({"Kit": [3]}, "Kit", "4") == "IndexError: list index out of range"
expr | Reports a ValueError | round_score({"Kit": [3]}, "Kit", "x") == "ValueError: invalid literal for int() with base 10: 'x'"
code | Uses except ... as | /except\s*\([^)]*\)\s*as\s+\w+\s*:/
output | Prints all four results | 12\nKeyError: 'Zed'\nIndexError: list index out of range\nValueError: invalid literal for int() with base 10: 'two'
=== quiz
? What does this print?
```python
try:
    int("9.5")
except ValueError as e:
    print(type(e).__name__)
```
+ `ValueError`
- `invalid literal for int() with base 10: '9.5'`
- `e`
- `<class 'ValueError'>`
> `type(e)` is the class, and `.__name__` is its name as a plain string.

? What does this print?
```python
menu = {"latte": 4}
try:
    menu["mocha"]
except KeyError as e:
    print(f"Missing {e}")
```
- `Missing mocha`
+ `Missing 'mocha'`
- `Missing KeyError`
> A `KeyError`'s message is the key itself, shown with quotes.

? What happens to `e` after the `except ValueError as e:` block ends?
- It keeps the exception for the rest of the program
- It becomes `None`
+ Python deletes it, so using it afterwards raises a `NameError`
> The `as` name only lives inside its `except` block. Save what you need, like `msg = str(e)`, before the block ends.
