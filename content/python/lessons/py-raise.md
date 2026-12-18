---
title: Raising Your Own Errors
kind: theory_practice
---
=== theory
So far, Python raised the exceptions. Your own functions can raise them too, with `raise`:

```python
def book_lane(lane):
    if lane < 1 or lane > 8:
        raise ValueError("lane must be between 1 and 8")
    return f"Lane {lane} booked"
```

`raise` stops the function immediately, like a `return` that carries an error instead of a value. The caller decides what to do about it:

```python
try:
    print(book_lane(9))
except ValueError as e:
    print("Sorry:", e)
```

```
Sorry: lane must be between 1 and 8
```

Why not just return `None` or `"error"`? Because a returned value is easy to ignore and passes silently into the rest of your program. An exception can't be ignored: either someone catches it, or the program stops with a clear message pointing at the problem.

Pick a fitting type. `ValueError` means "right type, unacceptable value", which covers most bad input. Write messages that say what was expected, so whoever reads them knows how to fix the call.
=== task
A bike rental shop charges by the hour.

1. Write a function `rental_cost(hours, rate)` that returns `hours * rate`, but first:
   - if `hours` is `0` or less, raise `ValueError("hours must be positive")`
   - if `hours` is more than `24`, raise `ValueError("max rental is 24 hours")`
2. Loop over `requests` and, for each number of hours, print `<hours>h: $<cost>` using a rate of `6`. If a `ValueError` is raised, print `<hours>h: <message>` instead.

Expected output:

```
2h: $12
0h: hours must be positive
30h: max rental is 24 hours
24h: $144
```
=== hint
Check the bad cases with `if` and `raise` before the `return`. In the loop, wrap the call in `try` and use `except ValueError as e:`.
=== starter
requests = [2, 0, 30, 24]


def rental_cost(hours, rate):
    # Your code here
    return hours * rate


for hours in requests:
    print(f"{hours}h: ${rental_cost(hours, 6)}")
=== solution
requests = [2, 0, 30, 24]


def rental_cost(hours, rate):
    if hours <= 0:
        raise ValueError("hours must be positive")
    if hours > 24:
        raise ValueError("max rental is 24 hours")
    return hours * rate


for hours in requests:
    try:
        print(f"{hours}h: ${rental_cost(hours, 6)}")
    except ValueError as e:
        print(f"{hours}h: {e}")
=== tests
expr | Returns the cost for valid hours | rental_cost(3, 5) == 15 and rental_cost(24, 1) == 24
expr | Raises for zero or negative hours | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^hours must be positive$", rental_cost, -2, 5) is None
expr | Raises for more than 24 hours | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^max rental is 24 hours$", rental_cost, 25, 5) is None
code | Uses raise ValueError | /raise\s+ValueError\s*\(/
output | Prints each request | 2h: $12\n0h: hours must be positive\n30h: max rental is 24 hours\n24h: $144
=== quiz
? What does this print?
```python
def pour(ml):
    if ml > 500:
        raise ValueError("cup too small")
    return "poured"

try:
    print(pour(600))
except ValueError as e:
    print(e)
```
- `poured`
+ `cup too small`
- `ValueError`
- Nothing: the program crashes
> `pour(600)` raises before returning, so `print(pour(600))` never prints. The `except` block prints the message.

? What happens to the code after a `raise` line inside a function?
- It runs, then the error is raised at the end
+ It doesn't run: the function stops right there
- It runs only if the caller catches the error
> `raise` exits the function immediately, carrying the exception to the caller.

? Why raise an exception instead of returning `"error"` for bad input?
- Exceptions make the function run faster
- Returned strings can't hold a message
+ A returned value can be ignored by mistake; an exception must be handled or the program stops
> Exceptions make problems loud. A sneaky `"error"` string can travel far into your program before anyone notices.
