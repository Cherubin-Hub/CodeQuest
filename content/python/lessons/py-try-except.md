---
title: Catching Errors with try/except
kind: theory_practice
---
=== theory
`int()` is great at turning `"12"` into `12`, but give it text like `"twelve"` and your whole program stops with an error:

```
ValueError: invalid literal for int() with base 10: 'twelve'
```

An error like this is called an **exception**. You can catch it and carry on with `try` and `except`:

```python
order = "twelve"
try:
    muffins = int(order)
    print("Baking", muffins)
except ValueError:
    muffins = 0
    print("Could not read the order")
print("Muffins:", muffins)
```

```
Could not read the order
Muffins: 0
```

Python runs the `try` block. If a line in it raises a `ValueError`, Python jumps straight to the matching `except` block, skipping the rest of `try` (so `Baking` never prints). If nothing goes wrong, the `except` block is skipped entirely. Either way, the program continues after the whole statement.

Name the exception you expect, like `except ValueError:`. A bare `except:` catches **everything**, including your own typos, which hides bugs.
=== task
A bakery's order form arrives as text.

1. Write a function `to_int(text)` that returns `int(text)`, or `0` when `text` can't be converted (catch `ValueError`).
2. Loop over `entries` and print each as `<entry> -> <number>`.
3. Print `Total muffins: <total>`, where the total is the sum of all the converted numbers.

Expected output:

```
3 -> 3
two -> 0
5 -> 5
4.5 -> 0
12 -> 12
Total muffins: 20
```
=== hint
Put `return int(text)` inside `try:`, and `return 0` inside `except ValueError:`. Note that `int("4.5")` fails too.
=== starter
entries = ["3", "two", "5", "4.5", "12"]


def to_int(text):
    # Your code here
    pass


# Print each entry, then the total
=== solution
entries = ["3", "two", "5", "4.5", "12"]


def to_int(text):
    try:
        return int(text)
    except ValueError:
        return 0


for entry in entries:
    print(f"{entry} -> {to_int(entry)}")

total = sum([to_int(entry) for entry in entries])
print(f"Total muffins: {total}")
=== tests
expr | to_int() converts good text | to_int("42") == 42 and to_int("-7") == -7
expr | to_int() returns 0 for bad text | to_int("lots") == 0 and to_int("") == 0 and to_int("2.5") == 0
code | Catches ValueError | /except\s+ValueError\s*:/
output | Prints each entry and the total | 3 -> 3\ntwo -> 0\n5 -> 5\n4.5 -> 0\n12 -> 12\nTotal muffins: 20
=== quiz
? What does this print?
```python
try:
    n = int("7 cakes")
    print("Got", n)
except ValueError:
    print("Bad number")
print("Done")
```
- `Got 7` then `Done`
+ `Bad number` then `Done`
- `Bad number` only
- The program crashes
> `int("7 cakes")` raises a `ValueError`, so Python jumps to `except`, skipping `print("Got", n)`. Then it carries on after the statement.

? What happens to the `except` block when the `try` block runs without any error?
- It runs anyway
+ It is skipped
- It runs before the `try` block
> `except` only runs when a matching exception is raised inside `try`.

? Why is `except ValueError:` better than a bare `except:`?
- A bare `except:` is a syntax error
+ A bare `except:` also hides unexpected errors, such as typos in your own code
- `except ValueError:` runs faster
> Catch only what you expect and know how to handle. Other errors should still show up so you can fix them.
