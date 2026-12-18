---
title: Writing Decorators
kind: theory_practice
---
=== theory
A **decorator** is a function that takes a function and returns a new one, usually a wrapper that adds behaviour before or after the original. You already know every piece: functions are values, closures remember things, and `*args, **kwargs` pass any arguments through.

```python
from functools import wraps

def stamped(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return f"[Library] {result}"
    return wrapper

@stamped
def due_note(title, days):
    return f"{title} is due in {days} days"

print(due_note("Holes", 7))
print(due_note.__name__)
```

```
[Library] Holes is due in 7 days
due_note
```

The `@stamped` line is shorthand for `due_note = stamped(due_note)`. From then on, calling `due_note` really calls `wrapper`, which calls the original.

`@wraps(func)` copies the original's name and docstring onto the wrapper. Without it, `due_note.__name__` would say `wrapper`, which makes error messages and debugging confusing. Always add it.
=== task
Write a decorator `logged(func)` for the bakery's helper functions. Its wrapper must:

1. print `Calling <name>` (the wrapped function's `__name__`),
2. call the original with all its arguments,
3. print `<name> returned <result>`,
4. return the result.

Use `@wraps(func)` from `functools`. Then decorate both `loaf_price` and `box_size` with `@logged` and run the program at the bottom of the starter.

Expected output:

```
Calling loaf_price
loaf_price returned 7.5
Calling box_size
box_size returned 3
Total: 7.5
```
=== hint
Inside `logged`, define `wrapper(*args, **kwargs)` decorated with `@wraps(func)`, use `func.__name__` in the messages, and `return wrapper` at the end.
=== starter
from functools import wraps

# Write the logged decorator here


def loaf_price(loaves, price=2.5):
    return loaves * price


def box_size(cookies):
    return (cookies + 5) // 6


total = loaf_price(3)
boxes = box_size(14)
print(f"Total: {total}")
=== solution
from functools import wraps


def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print(f"Calling {func.__name__}")
        result = func(*args, **kwargs)
        print(f"{func.__name__} returned {result}")
        return result
    return wrapper


@logged
def loaf_price(loaves, price=2.5):
    return loaves * price


@logged
def box_size(cookies):
    return (cookies + 5) // 6


total = loaf_price(3)
boxes = box_size(14)
print(f"Total: {total}")
=== tests
output | Logs both calls and prints the total | Calling loaf_price\nloaf_price returned 7.5\nCalling box_size\nbox_size returned 3\nTotal: 7.5
expr | Decorated functions still return the right values | loaf_price(2, price=4) == 8 and box_size(6) == 1
expr | logged() works on any function | logged(lambda a, b: a - b)(10, 4) == 6
expr | @wraps keeps the original names | loaf_price.__name__ == "loaf_price" and box_size.__name__ == "box_size"
code | Uses the @logged syntax | /^\s*@logged\s*$/m
=== quiz
? What is `@shiny` above `def gem(): ...` shorthand for?
- `shiny = gem(shiny)`
+ `gem = shiny(gem)`
- `gem = shiny()`
> The decorator receives the function and whatever it returns replaces the name `gem`.

? What does this print?
```python
def twice(func):
    def wrapper(*args):
        func(*args)
        func(*args)
    return wrapper

@twice
def cheer(team):
    print(f"Go {team}!")

cheer("Otters")
```
- `Go Otters!`
+ `Go Otters!` on two lines
- Nothing, because `wrapper` is never called
> Calling `cheer` now calls `wrapper`, which calls the original `cheer` two times.

? Why add `@wraps(func)` inside a decorator?
- It makes the wrapper run faster
- It is required, or the decorator raises an error
+ It copies the original function's name and docstring onto the wrapper
> Without `@wraps`, the decorated function reports its name as `wrapper`. The code still runs, but debugging gets harder.
