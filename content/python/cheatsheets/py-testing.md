## assert
```python
assert total == 12, "total should be 12"   # AssertionError if false
```
Python skips asserts when run with `-O`. Don't use them to validate input.

## unittest
```python
import io
import unittest

class TestCart(unittest.TestCase):
    def setUp(self) -> None:          # runs before EACH test
        self.cart = Cart()

    def test_starts_empty(self) -> None:
        self.assertEqual(self.cart.count(), 0)

    def test_rejects_zero(self) -> None:
        with self.assertRaises(ValueError):
            self.cart.add("pen", 0)

suite = unittest.TestLoader().loadTestsFromTestCase(TestCart)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(result.testsRun, len(result.failures), len(result.errors))
print(result.wasSuccessful())
```
In a real project: `python -m unittest`.

## Common checks
| Method | Passes when |
|---|---|
| `assertEqual(a, b)` | `a == b` |
| `assertTrue(x)` / `assertFalse(x)` | `x` is truthy / falsy |
| `assertIn(item, box)` | `item in box` |
| `assertIsNone(x)` | `x is None` |
| `assertRaises(Error)` | the block raises `Error` |

## Choosing cases
- a normal value
- the exact boundary, and just either side of it
- empty or zero: `[]`, `""`, `0`
- invalid input that should raise

```python
for grams in [1, 2000]:                 # inside a test method
    with self.subTest(grams=grams):     # report names the failing input
        self.assertEqual(cost(grams), 4.0)
```

## Mocks
```python
from unittest.mock import Mock, patch

fake = Mock(return_value=3)
fake("a")
fake.assert_called_once_with("a")

with patch("weather.today", return_value="sunny") as today:
    ...                                   # code calling weather.today()
today.assert_called_once()
```
`side_effect=ValueError("down")` makes a mock raise. `assert_not_called()` checks it was never used.

## doctest
```python
def shout(word: str) -> str:
    """
    >>> shout("hey")
    'HEY!'
    """
    return word.upper() + "!"

import doctest
doctest.run_docstring_examples(shout, globals())   # silent when all pass
doctest.testmod()                                  # whole module, in a script
```
