---
title: Catching Specific Exceptions
kind: theory_practice
---
=== theory
Different mistakes raise different exceptions. These four come up all the time:

| Exception | Example that raises it |
|---|---|
| `ValueError` | `int("abc")`: right type, bad value |
| `KeyError` | `stock["jam"]` when the dict has no `"jam"` key |
| `IndexError` | `shelf[9]` on a 3-item list |
| `ZeroDivisionError` | `rations // 0` |

One `try` can have **several** `except` blocks. Python checks them from top to bottom and runs the **first** one that matches:

```python
fuel = {"main": [80, 75]}
try:
    level = fuel["backup"][0]
except KeyError:
    print("No such tank")
except IndexError:
    print("No reading yet")
```

```
No such tank
```

When several errors need the same handling, group them in a tuple:

```python
except (KeyError, IndexError):
    print("Reading unavailable")
```

Any exception you don't list is **not** caught, and still stops the program. That's a good thing: an unexpected error is a bug you want to see, not hide.
=== task
A space station stores daily supply readings, one list per supply.

Write a function `daily_share(item, day, crew)` that returns `supplies[item][day] // crew`, but handles problems with **three separate** `except` blocks:

| Exception | Return |
|---|---|
| `KeyError` | `"Unknown supply: <item>"` |
| `IndexError` | `"No reading for day <day>"` |
| `ZeroDivisionError` | `"Crew can't be zero"` |

The starter prints five calls. Expected output:

```
20
Unknown supply: coffee
No reading for day 5
Crew can't be zero
55
```
=== hint
Put the `return supplies[item][day] // crew` line in `try:`, then add one `except` block per exception type.
=== starter
supplies = {
    "oxygen": [80, 75, 90],
    "water": [120, 110],
}


def daily_share(item, day, crew):
    # Your code here
    pass


print(daily_share("oxygen", 0, 4))
print(daily_share("coffee", 0, 4))
print(daily_share("water", 5, 2))
print(daily_share("oxygen", 1, 0))
print(daily_share("water", 1, 2))
=== solution
supplies = {
    "oxygen": [80, 75, 90],
    "water": [120, 110],
}


def daily_share(item, day, crew):
    try:
        return supplies[item][day] // crew
    except KeyError:
        return f"Unknown supply: {item}"
    except IndexError:
        return f"No reading for day {day}"
    except ZeroDivisionError:
        return "Crew can't be zero"


print(daily_share("oxygen", 0, 4))
print(daily_share("coffee", 0, 4))
print(daily_share("water", 5, 2))
print(daily_share("oxygen", 1, 0))
print(daily_share("water", 1, 2))
=== tests
expr | Divides a real reading | daily_share("oxygen", 2, 3) == 30
expr | Handles a missing supply | daily_share("fuel", 0, 1) == "Unknown supply: fuel"
expr | Handles a missing day | daily_share("oxygen", 3, 1) == "No reading for day 3"
expr | Handles a crew of zero | daily_share("water", 0, 0) == "Crew can't be zero"
code | Uses separate except blocks | /^(?=[\s\S]*except\s+KeyError\s*:)(?=[\s\S]*except\s+IndexError\s*:)(?=[\s\S]*except\s+ZeroDivisionError\s*:)/
output | Prints all five results | 20\nUnknown supply: coffee\nNo reading for day 5\nCrew can't be zero\n55
=== quiz
? Which exception does this raise?
```python
seats = ["A1", "A2", "A3"]
print(seats[3])
```
- `KeyError`
+ `IndexError`
- `ValueError`
> Index 3 is past the end of a 3-item list (indexes 0 to 2), which raises `IndexError`.

? What does this print?
```python
prices = {"tea": 3}
try:
    print(prices["cocoa"] // 0)
except ZeroDivisionError:
    print("zero")
except KeyError:
    print("missing")
```
- `zero`
+ `missing`
- `zero` then `missing`
> `prices["cocoa"]` fails first with a `KeyError`, so the division never happens. Only the first matching `except` block runs.

? How do you handle `KeyError` and `IndexError` with the same code?
- `except KeyError or IndexError:`
+ `except (KeyError, IndexError):`
- `except KeyError and IndexError:`
> Group exception types in a tuple. `KeyError or IndexError` just evaluates to `KeyError`, and `KeyError and IndexError` evaluates to `IndexError`, so each catches only one type.
