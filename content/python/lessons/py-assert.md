---
title: Assertions and Test Functions
kind: theory_practice
---
=== theory
How do you know your code works? You check it, and the easiest check is an **assert**:

```python
assert 2 + 2 == 4                        # true: nothing happens
assert len([]) == 1, "list should have one item"
```

When the condition is false, Python raises `AssertionError` with your message. A **test** is a small function full of asserts that calls your code with known inputs and checks the answers:

```python
def membership_fee(months: int) -> int:
    return months * 5

def test_fee() -> None:
    assert membership_fee(1) == 5
    assert membership_fee(12) == 60, "a year costs 60"
```

You can run a list of tests yourself and report each one:

```python
for test in [test_fee]:
    try:
        test()
        print(f"PASS {test.__name__}")
    except AssertionError as err:
        print(f"FAIL {test.__name__}: {err}")
```

Every function knows its own name through `__name__`, which is handy for reports.

One warning: Python skips `assert` lines when started with the `-O` (optimize) flag. Use asserts to check your own code, never to validate user input. Raise a `ValueError` for that.
=== task
The bakery's `bulk_price()` should give **10% off for 12 or more loaves**, rounded to 2 decimals. Write three tests, each a single `assert` with a message of your choice:

| Test | Checks |
|---|---|
| `test_small_order()` | `bulk_price(3, 2.5) == 7.5` |
| `test_bulk_discount()` | `bulk_price(12, 2.0) == 21.6` |
| `test_zero_loaves()` | `bulk_price(0, 4.0) == 0` |

Then loop over the three tests in that order and print `PASS <name>` or `FAIL <name>: <message>`, like the theory.

One test will fail, because `bulk_price()` has a bug. Read the FAIL line, then fix the function so the output becomes:

```
PASS test_small_order
PASS test_bulk_discount
PASS test_zero_loaves
```
=== hint
Exactly 12 loaves should get the discount. Look closely at the comparison in the `if`.
=== starter
def bulk_price(loaves: int, price: float) -> float:
    total = loaves * price
    if loaves > 12:
        total *= 0.9
    return round(total, 2)


# Your code here: three test functions, then a loop that runs them
=== solution
def bulk_price(loaves: int, price: float) -> float:
    total = loaves * price
    if loaves >= 12:
        total *= 0.9
    return round(total, 2)


def test_small_order() -> None:
    assert bulk_price(3, 2.5) == 7.5, "3 loaves at 2.50 cost 7.50"


def test_bulk_discount() -> None:
    assert bulk_price(12, 2.0) == 21.6, "12 loaves get 10% off"


def test_zero_loaves() -> None:
    assert bulk_price(0, 4.0) == 0, "no loaves cost nothing"


for test in [test_small_order, test_bulk_discount, test_zero_loaves]:
    try:
        test()
        print(f"PASS {test.__name__}")
    except AssertionError as err:
        print(f"FAIL {test.__name__}: {err}")
=== tests
expr | bulk_price() is fixed | bulk_price(12, 1.0) == 10.8 and bulk_price(11, 1.0) == 11.0 and bulk_price(20, 3.0) == 54.0
expr | test_bulk_discount() catches a missing discount | __import__("unittest.mock").mock.patch.dict(globals(), {"bulk_price": lambda n, p: round(n * p, 2)})(lambda: __import__("unittest").TestCase().assertRaises(AssertionError, test_bulk_discount))() is None
expr | test_small_order() catches a wrong price | __import__("unittest.mock").mock.patch.dict(globals(), {"bulk_price": lambda n, p: round(n * p + 1, 2)})(lambda: __import__("unittest").TestCase().assertRaises(AssertionError, test_small_order))() is None
code | Uses assert | /\bassert\b/
output | All three tests pass | PASS test_small_order\nPASS test_bulk_discount\nPASS test_zero_loaves
=== quiz
? What happens when this line runs?
```python
assert 3 > 5, "three is not bigger"
```
- It prints `three is not bigger` and carries on
+ It raises `AssertionError: three is not bigger`
- Nothing, because asserts only run inside test functions
> A false condition raises `AssertionError`, with the text after the comma as its message.

? Why shouldn't you use `assert` to check what a user typed into your app?
- `assert` only works with numbers
+ Python can be started with `-O`, which skips every `assert`
- `assert` can't show a custom error message
> With optimizations on, asserts disappear, and so would your validation. Raise a real exception such as `ValueError` instead.

? What does `test_fee.__name__` give?
- `test_fee()`
+ `'test_fee'`
- The test's result, `True` or `False`
> `__name__` is the function's name as a string, which makes it easy to print readable test reports.
