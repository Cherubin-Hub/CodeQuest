---
title: Choosing Test Cases
kind: theory_practice
---
=== theory
A test suite is only as good as the inputs it tries. Bugs love to hide at the **edges**, so pick cases on purpose:

| Kind of case | Example for "free shipping from 50" |
|---|---|
| A normal value | 20 and 80 |
| The exact boundary | 50 |
| Just either side | 49 and 51 |
| Empty or zero | `0`, `""`, `[]` |
| Invalid input | `-5`, which should raise an error |

Why the boundary? The most common slip is writing `>` where you meant `>=`. A test with 80 passes either way. Only a test with exactly 50 notices.

You can check several inputs in one test with a loop and `self.subTest()`, so the report names the input that failed:

```python
def test_free_shipping(self) -> None:
    for total in [50, 51, 200]:
        with self.subTest(total=total):
            self.assertEqual(shipping(total), 0)
```

A good habit: for every `if` in the code, test the value that makes it just true and the value that makes it just false.
=== task
A courier charges by weight in grams:

| Weight | Cost |
|---|---|
| 1 to 2000 g | `4.0` |
| 2001 to 10000 g | `9.5` |
| over 10000 g | `15.0` |
| 0 or less | raises `ValueError` |

`shipping_cost()` is already correct. Write `TestShipping(unittest.TestCase)` with these four tests, checking **every** value listed:

| Method | Inputs and expected results |
|---|---|
| `test_small_parcels` | `1` and `2000` cost `4.0` |
| `test_medium_parcels` | `2001` and `10000` cost `9.5` |
| `test_large_parcels` | `10001` and `50000` cost `15.0` |
| `test_rejects_empty_weight` | `0` and `-5` raise `ValueError` |

Your suite will also be run against broken versions of `shipping_cost()`, and it must catch each one. Then run it into `result` and print:

```
Ran 4 tests: 0 failed, 0 errors
```
=== hint
Loop over the two inputs inside each test, with `self.subTest(grams=grams)` around each check.
=== starter
import io
import unittest


def shipping_cost(grams: int) -> float:
    if grams <= 0:
        raise ValueError("weight must be positive")
    if grams <= 2000:
        return 4.0
    if grams <= 10000:
        return 9.5
    return 15.0


class TestShipping(unittest.TestCase):
    # Your code here: four tests
    pass


suite = unittest.TestLoader().loadTestsFromTestCase(TestShipping)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
=== solution
import io
import unittest


def shipping_cost(grams: int) -> float:
    if grams <= 0:
        raise ValueError("weight must be positive")
    if grams <= 2000:
        return 4.0
    if grams <= 10000:
        return 9.5
    return 15.0


class TestShipping(unittest.TestCase):
    def test_small_parcels(self) -> None:
        for grams in [1, 2000]:
            with self.subTest(grams=grams):
                self.assertEqual(shipping_cost(grams), 4.0)

    def test_medium_parcels(self) -> None:
        for grams in [2001, 10000]:
            with self.subTest(grams=grams):
                self.assertEqual(shipping_cost(grams), 9.5)

    def test_large_parcels(self) -> None:
        for grams in [10001, 50000]:
            with self.subTest(grams=grams):
                self.assertEqual(shipping_cost(grams), 15.0)

    def test_rejects_empty_weight(self) -> None:
        for grams in [0, -5]:
            with self.subTest(grams=grams):
                with self.assertRaises(ValueError):
                    shipping_cost(grams)


suite = unittest.TestLoader().loadTestsFromTestCase(TestShipping)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
=== tests
expr | The suite passes on the correct function | result.testsRun == 4 and result.wasSuccessful()
expr | Catches a bug at the 2000 g boundary | __import__("unittest.mock").mock.patch.dict(globals(), {"shipping_cost": lambda g: (_ for _ in ()).throw(ValueError("bad")) if g <= 0 else 4.0 if g < 2000 else 9.5 if g <= 10000 else 15.0})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestShipping)).wasSuccessful())()
expr | Catches a bug at the 10000 g boundary | __import__("unittest.mock").mock.patch.dict(globals(), {"shipping_cost": lambda g: (_ for _ in ()).throw(ValueError("bad")) if g <= 0 else 4.0 if g <= 2000 else 9.5 if g < 10000 else 15.0})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestShipping)).wasSuccessful())()
expr | Catches a missing check for 0 g | __import__("unittest.mock").mock.patch.dict(globals(), {"shipping_cost": lambda g: (_ for _ in ()).throw(ValueError("bad")) if g < 0 else 4.0 if g <= 2000 else 9.5 if g <= 10000 else 15.0})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestShipping)).wasSuccessful())()
output | Prints the summary | Ran 4 tests: 0 failed, 0 errors
=== quiz
? A discount applies to orders of 100 or more. Which single test input is most likely to catch a `>` versus `>=` mistake?
- `250`
+ `100`
- `0`
- `1000`
> Only the exact boundary behaves differently under `>` and `>=`.

? Why wrap each check in `with self.subTest(...)` inside a loop?
- It makes the tests run faster
+ The report then shows which input failed, and the other inputs are still checked
- It turns one test method into several separate test classes
> Without `subTest`, the first failing input stops the method and the report doesn't say which value broke.

? A function averages a list of ratings. Which input is an edge case worth its own test?
- `[4, 5, 3]`
+ `[]`
- `[2, 2, 4]`
> An empty list would divide by zero, so decide what should happen and test it.
