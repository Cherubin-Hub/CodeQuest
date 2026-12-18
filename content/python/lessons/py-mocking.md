---
title: Mocks and Patching
kind: theory_practice
---
=== theory
Some code talks to the outside world: sensors, radios, payment systems. You can't call those in a test. They're slow, they cost money, or they aren't there. **unittest.mock** swaps them for fakes.

A `Mock` accepts any call, returns what you tell it to, and remembers how it was called:

```python
from unittest.mock import Mock

beacon = Mock(return_value=True)
beacon("Deck A", volume=3)
beacon.assert_called_once_with("Deck A", volume=3)   # passes silently
print(beacon.call_count)                              # 1
```

`patch()` replaces a name **for a short time**, then puts the original back. Give it the dotted path where your code *looks the name up*:

```python
from unittest.mock import patch

with patch("radio.ping", return_value=42) as fake_ping:
    print(signal_strength())          # code that calls radio.ping()
fake_ping.assert_called_once()
```

Inside the `with` block, `radio.ping` is a Mock returning `42`. Afterwards, the real function is back. Other useful checks: `assert_not_called()`, `call_args`, and `side_effect=ValueError("offline")` to make the fake raise.
=== task
The space station's `check_deck()` uses the `station` module, which works like this:

- `station.read_oxygen(deck: str) -> float` reads a real sensor
- `station.send_alert(to: str, message: str) -> None` uses the real radio

Neither works in the simulator: both raise `RuntimeError`. Write `TestCheckDeck(unittest.TestCase)` with two tests that patch them:

1. `test_normal_oxygen_no_alert`: with `read_oxygen` returning `20.9`, `check_deck("B")` returns `"ok"` and `send_alert` is **not called**.
2. `test_low_oxygen_sends_alert`: with `read_oxygen` returning `18.0`, `check_deck("C")` returns `"alert"` and `send_alert` was called once with `("commander", "Low oxygen on C: 18.0%")`.

Your tests will also be run against broken versions of `check_deck()`. Then run the suite into `result` and print:

```
Ran 2 tests: 0 failed, 0 errors
```
=== hint
Patch both names in one `with`: `with patch("station.read_oxygen", return_value=20.9), patch("station.send_alert") as alert:`.
=== setup
import sys as _sys, types as _types
_m = _types.ModuleType("station")
exec('''
def read_oxygen(deck):
    raise RuntimeError("No sensor connected in the simulator")

def send_alert(to, message):
    raise RuntimeError("No radio link in the simulator")
''', _m.__dict__)
_sys.modules["station"] = _m
del _sys, _types, _m
=== starter
import io
import unittest
from unittest.mock import patch

import station


def check_deck(deck: str) -> str:
    level = station.read_oxygen(deck)
    if level < 19.5:
        station.send_alert("commander", f"Low oxygen on {deck}: {level}%")
        return "alert"
    return "ok"


class TestCheckDeck(unittest.TestCase):
    # Your code here: two tests that patch station.read_oxygen and station.send_alert
    pass


suite = unittest.TestLoader().loadTestsFromTestCase(TestCheckDeck)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
=== solution
import io
import unittest
from unittest.mock import patch

import station


def check_deck(deck: str) -> str:
    level = station.read_oxygen(deck)
    if level < 19.5:
        station.send_alert("commander", f"Low oxygen on {deck}: {level}%")
        return "alert"
    return "ok"


class TestCheckDeck(unittest.TestCase):
    def test_normal_oxygen_no_alert(self) -> None:
        with patch("station.read_oxygen", return_value=20.9), patch("station.send_alert") as alert:
            self.assertEqual(check_deck("B"), "ok")
        alert.assert_not_called()

    def test_low_oxygen_sends_alert(self) -> None:
        with patch("station.read_oxygen", return_value=18.0), patch("station.send_alert") as alert:
            self.assertEqual(check_deck("C"), "alert")
        alert.assert_called_once_with("commander", "Low oxygen on C: 18.0%")


suite = unittest.TestLoader().loadTestsFromTestCase(TestCheckDeck)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
=== tests
expr | Both tests pass on the real function | result.testsRun == 2 and result.wasSuccessful()
expr | Catches a version that never sends the alert | __import__("unittest.mock").mock.patch.dict(globals(), {"check_deck": lambda deck: "alert" if __import__("station").read_oxygen(deck) < 19.5 else "ok"})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestCheckDeck)).wasSuccessful())()
expr | Catches a version that alerts even when oxygen is fine | __import__("unittest.mock").mock.patch.dict(globals(), {"check_deck": lambda deck: (lambda level: (__import__("station").send_alert("commander", f"Low oxygen on {deck}: {level}%"), "alert" if level < 19.5 else "ok")[1])(__import__("station").read_oxygen(deck))})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestCheckDeck)).wasSuccessful())()
expr | Catches an alert with the wrong message | __import__("unittest.mock").mock.patch.dict(globals(), {"check_deck": lambda deck: (lambda level: (__import__("station").send_alert("commander", "Low oxygen!") if level < 19.5 else None, "alert" if level < 19.5 else "ok")[1])(__import__("station").read_oxygen(deck))})(lambda: not __import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestCheckDeck)).wasSuccessful())()
code | Uses patch() | /\bpatch\s*\(/
output | Prints the summary | Ran 2 tests: 0 failed, 0 errors
=== quiz
? What does this print?
```python
from unittest.mock import Mock

scale = Mock(return_value=7)
scale("flour")
weight = scale("sugar")
print(scale.call_count, weight)
```
+ `2 7`
- `1 7`
- `2 None`
- `7 2`
> The mock was called twice, and every call returns its `return_value`, `7`.

? Code in `report.py` does `import weather` and calls `weather.today()`. What should a test patch?
+ `patch("weather.today")`
- `patch("today")`
- `patch("report.py")`
> Patch the name where the code looks it up. Here that's the `today` attribute of the `weather` module.

? What happens to the patched name when the `with patch(...)` block ends?
- It stays a Mock for the rest of the program
+ The original object is put back
- It is deleted
> `patch()` only swaps the name inside the block (or the decorated test), so tests can't leak fakes into each other.
