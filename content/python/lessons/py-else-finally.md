---
title: else and finally
kind: theory_practice
---
=== theory
A `try` statement can have two more blocks:

- `else` runs only when the `try` block finished **without** an exception.
- `finally` runs **always**: after success, after a caught error, and even when the `try` block hits a `return`.

```python
def feed(tank, grams_text):
    try:
        grams = int(grams_text)
    except ValueError:
        print(tank, "skipped: bad amount")
    else:
        print(tank, "fed", grams, "g")
    finally:
        print(tank, "lid closed")

feed("Reef", "15")
feed("Pond", "lots")
```

```
Reef fed 15 g
Reef lid closed
Pond skipped: bad amount
Pond lid closed
```

Why not put the `else` code at the end of `try`? Keeping `try` short means you only catch errors from the line you expect to fail. A bug in the success code won't be silently swallowed by your `except`.

`finally` is for clean-up that must happen no matter what: closing a lid, saving a log, releasing a booking. The order is always `try`, `except`, `else`, `finally`.
=== task
An aquarium logs its temperature checks.

Write a function `check_tank(name, temp_text, log)` that appends lines to the list `log`:

1. In `try`, convert `temp_text` with `float()`.
2. In `except ValueError`, append `"<name>: unreadable"`.
3. In `else`, append `"<name>: <temp> C"` (the converted float).
4. In `finally`, append `"<name>: check done"`.

The starter checks three tanks and prints the log. Expected output:

```
Reef: 24.5 C
Reef: check done
Kelp: unreadable
Kelp: check done
Lagoon: 26.0 C
Lagoon: check done
```
=== hint
Use all four blocks in order: `try`, `except ValueError:`, `else:`, `finally:`. The `else` block can use the variable set in `try`.
=== starter
def check_tank(name, temp_text, log):
    # Your code here
    pass


log = []
check_tank("Reef", "24.5", log)
check_tank("Kelp", "warm", log)
check_tank("Lagoon", "26", log)

for line in log:
    print(line)
=== solution
def check_tank(name, temp_text, log):
    try:
        temp = float(temp_text)
    except ValueError:
        log.append(f"{name}: unreadable")
    else:
        log.append(f"{name}: {temp} C")
    finally:
        log.append(f"{name}: check done")


log = []
check_tank("Reef", "24.5", log)
check_tank("Kelp", "warm", log)
check_tank("Lagoon", "26", log)

for line in log:
    print(line)
=== tests
expr | Logs a good reading, then done | (lambda log: (check_tank("Moon", "19", log), log)[1] == ["Moon: 19.0 C", "Moon: check done"])([])
expr | Logs a bad reading, then done | (lambda log: (check_tank("Delta", "??", log), log)[1] == ["Delta: unreadable", "Delta: check done"])([])
code | Uses an else block | /^\s*else\s*:/m
code | Uses a finally block | /^\s*finally\s*:/m
output | Prints the whole log | Reef: 24.5 C\nReef: check done\nKelp: unreadable\nKelp: check done\nLagoon: 26.0 C\nLagoon: check done
=== quiz
? What does this print?
```python
try:
    n = int("8")
except ValueError:
    print("bad")
else:
    print("good")
finally:
    print("end")
```
- `good`
+ `good` then `end`
- `bad` then `end`
- `end`
> No exception happened, so `except` is skipped, `else` runs, and `finally` always runs last.

? When does a `finally` block run?
- Only when an exception was caught
- Only when no exception happened
+ Every time, whether or not an exception happened
> `finally` is for clean-up that must always happen, even after a `return` inside `try`.

? What does this print?
```python
def ticket():
    try:
        return "issued"
    finally:
        print("printer off")

print(ticket())
```
- `issued`
+ `printer off` then `issued`
- `issued` then `printer off`
> The `finally` block runs as the function is leaving, before the caller receives and prints the returned value.
