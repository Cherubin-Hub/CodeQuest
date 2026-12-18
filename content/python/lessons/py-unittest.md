---
title: Testing with unittest
kind: theory_practice
---
=== theory
Hand-written test loops get repetitive. The standard library's **unittest** module organizes tests for you. Group them in a class that inherits from `unittest.TestCase`. Every method whose name starts with `test` is one test:

```python
import unittest

class TestLocker(unittest.TestCase):
    def setUp(self) -> None:
        self.locker = Locker(code="1234")   # fresh before EACH test

    def test_opens_with_right_code(self) -> None:
        self.assertTrue(self.locker.open("1234"))

    def test_wrong_code_raises(self) -> None:
        with self.assertRaises(ValueError):
            self.locker.open("0000")
```

Handy checks: `assertEqual(a, b)`, `assertTrue(x)`, `assertFalse(x)`, `assertIn(item, box)` and `assertRaises(Error)`. When one fails, the report shows both values, not just "assertion failed".

In a real project you'd run `python -m unittest` in a terminal. Here, load the suite and run it into a result object, then print a summary:

```python
import io
suite = unittest.TestLoader().loadTestsFromTestCase(TestLocker)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
```

A *failure* is a check that didn't hold. An *error* is an unexpected exception inside a test.
=== task
Test the festival's `TicketCart`. Write `TestTicketCart(unittest.TestCase)` with a `setUp()` that creates `self.cart = TicketCart()`, and these four tests:

| Method | Checks |
|---|---|
| `test_starts_empty` | `count()` is `0` |
| `test_add_same_ticket_merges` | adding `"day pass"` twice gives `items == {"day pass": 2}` |
| `test_rejects_zero_quantity` | `add("vip", 0)` raises `ValueError` (use `assertRaises`) |
| `test_contains_added_ticket` | after `add("camping", 3)`, `"camping"` is in `items` (use `assertIn`) |

Then run the suite into a variable named `result` and print the summary line from the theory:

```
Ran 4 tests: 0 failed, 0 errors
```
=== hint
Inside a test, use `self.cart`, which `setUp()` rebuilds before every test. Write `with self.assertRaises(ValueError):` and then the call on the next, indented line.
=== starter
import io
import unittest


class TicketCart:
    def __init__(self) -> None:
        self.items: dict[str, int] = {}

    def add(self, ticket: str, qty: int = 1) -> None:
        if qty < 1:
            raise ValueError("qty must be at least 1")
        self.items[ticket] = self.items.get(ticket, 0) + qty

    def count(self) -> int:
        return sum(self.items.values())


class TestTicketCart(unittest.TestCase):
    # Your code here: setUp() and four tests
    pass


# Your code here: run the suite and print the summary
=== solution
import io
import unittest


class TicketCart:
    def __init__(self) -> None:
        self.items: dict[str, int] = {}

    def add(self, ticket: str, qty: int = 1) -> None:
        if qty < 1:
            raise ValueError("qty must be at least 1")
        self.items[ticket] = self.items.get(ticket, 0) + qty

    def count(self) -> int:
        return sum(self.items.values())


class TestTicketCart(unittest.TestCase):
    def setUp(self) -> None:
        self.cart = TicketCart()

    def test_starts_empty(self) -> None:
        self.assertEqual(self.cart.count(), 0)

    def test_add_same_ticket_merges(self) -> None:
        self.cart.add("day pass")
        self.cart.add("day pass")
        self.assertEqual(self.cart.items, {"day pass": 2})

    def test_rejects_zero_quantity(self) -> None:
        with self.assertRaises(ValueError):
            self.cart.add("vip", 0)

    def test_contains_added_ticket(self) -> None:
        self.cart.add("camping", 3)
        self.assertIn("camping", self.cart.items)


suite = unittest.TestLoader().loadTestsFromTestCase(TestTicketCart)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
=== tests
expr | Has the four test methods | {"test_starts_empty", "test_add_same_ticket_merges", "test_rejects_zero_quantity", "test_contains_added_ticket"} <= set(dir(TestTicketCart))
expr | The suite passes on the real cart | result.testsRun == 4 and result.wasSuccessful()
expr | The suite catches a cart that doesn't merge or validate | __import__("unittest.mock").mock.patch.object(TicketCart, "add", lambda self, t, q=1: self.items.__setitem__(t, q))(lambda: len(__import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestTicketCart)).failures) >= 2)()
code | Uses assertRaises | /assertRaises\s*\(\s*ValueError/
output | Prints the summary | Ran 4 tests: 0 failed, 0 errors
=== quiz
? Which methods does unittest run as tests?
- Every method in the class
+ Methods whose names start with `test`
- Only methods decorated with `@test`
- Only `setUp()`
> The loader collects methods named `test...`. Helpers with other names, and `setUp()`, aren't counted as tests.

? When does `setUp()` run?
- Once, before the whole class
+ Before each test method
- Only when a test fails
> Each test gets a fresh `setUp()`, so tests can't spoil each other's data.

? A test calls `int("ten")` by accident and crashes with `ValueError`. How does the result count it?
- As a failure
+ As an error
- As a pass, since `ValueError` is a normal exception
> Failures are checks that didn't hold, like a failing `assertEqual`. Unexpected exceptions are counted as errors.
