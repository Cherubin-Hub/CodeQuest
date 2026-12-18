---
title: Context Managers
kind: theory_practice
---
=== theory
You've used `with open(...)` to make sure a file always gets closed. Any object can work with `with` if it has two special methods:

- `__enter__(self)` runs at the start. Whatever it returns goes into the `as` name.
- `__exit__(self, exc_type, exc, tb)` runs at the end, **even if the block raised an error**. Return `False` (or nothing) to let the error carry on.

```python
class Exhibit:
    def __init__(self, room):
        self.room = room

    def __enter__(self):
        print(f"Lights on in {self.room}")
        return self

    def __exit__(self, exc_type, exc, tb):
        print(f"Lights off in {self.room}")
        return False

with Exhibit("Hall of Fossils") as ex:
    print("Visitors admire the fossils")
```

```
Lights on in Hall of Fossils
Visitors admire the fossils
Lights off in Hall of Fossils
```

For small cases, `contextlib.contextmanager` turns a generator into a context manager. Code before `yield` is the "enter" part. Put the "exit" part in `finally` so it runs even after an error:

```python
from contextlib import contextmanager

@contextmanager
def guided_tour(guide):
    print(f"{guide} starts the tour")
    try:
        yield
    finally:
        print(f"{guide} ends the tour")
```
=== task
At the coffee roastery, every batch must be logged from start to finish, even when something goes wrong.

1. Write a class `RoastBatch`:
   - `__init__(self, beans)` stores `beans` and an empty list `steps`.
   - `add(self, step)` appends `step` to `steps`.
   - `__enter__` prints `Start roast: <beans>` and returns the batch itself.
   - `__exit__` prints `End roast: <beans>, steps: <number of steps>` and returns `False`.
2. Write `cooling(beans)` decorated with `@contextmanager`. It prints `Cooling <beans>...`, yields, then (in a `finally`) prints `Cooled <beans>`.
3. Run the program at the bottom of the starter.

Expected output:

```
Start roast: Ethiopia
End roast: Ethiopia, steps: 3
Cooling Ethiopia...
Stirring
Cooled Ethiopia
Start roast: Brazil
End roast: Brazil, steps: 1
Problem: Too hot!
```
=== hint
`__exit__` needs four parameters: `self, exc_type, exc, tb`. In `cooling`, wrap the `yield` in `try:` and print the last line in `finally:`.
=== starter
from contextlib import contextmanager

# 1. RoastBatch class

# 2. cooling(beans)


# 3. The program (uncomment it when your code is ready)
# with RoastBatch("Ethiopia") as batch:
#     batch.add("drying")
#     batch.add("browning")
#     batch.add("first crack")
#
# with cooling("Ethiopia"):
#     print("Stirring")
#
# try:
#     with RoastBatch("Brazil") as batch:
#         batch.add("drying")
#         raise ValueError("Too hot!")
# except ValueError as err:
#     print(f"Problem: {err}")
=== solution
from contextlib import contextmanager


class RoastBatch:
    def __init__(self, beans):
        self.beans = beans
        self.steps = []

    def add(self, step):
        self.steps.append(step)

    def __enter__(self):
        print(f"Start roast: {self.beans}")
        return self

    def __exit__(self, exc_type, exc, tb):
        print(f"End roast: {self.beans}, steps: {len(self.steps)}")
        return False


@contextmanager
def cooling(beans):
    print(f"Cooling {beans}...")
    try:
        yield
    finally:
        print(f"Cooled {beans}")


with RoastBatch("Ethiopia") as batch:
    batch.add("drying")
    batch.add("browning")
    batch.add("first crack")

with cooling("Ethiopia"):
    print("Stirring")

try:
    with RoastBatch("Brazil") as batch:
        batch.add("drying")
        raise ValueError("Too hot!")
except ValueError as err:
    print(f"Problem: {err}")
=== tests
output | Logs every batch, even the one that fails | Start roast: Ethiopia\nEnd roast: Ethiopia, steps: 3\nCooling Ethiopia...\nStirring\nCooled Ethiopia\nStart roast: Brazil\nEnd roast: Brazil, steps: 1\nProblem: Too hot!
expr | __enter__ returns the batch itself | (lambda b: b.__enter__() is b and b.beans == "Kenya" and b.steps == [])(RoastBatch("Kenya"))
expr | __exit__ doesn't swallow errors | not RoastBatch("Peru").__exit__(ValueError, ValueError("oops"), None)
code | Uses @contextmanager | /@contextmanager/
code | Defines __exit__ | /def\s+__exit__\s*\(/
=== quiz
? What does `__enter__` return in a `with Thing() as t:` statement?
- Always the `Thing` object, whatever the method returns
+ Whatever `__enter__` returns becomes `t`
- Nothing: `t` is set by `__exit__`
> The `as` name gets `__enter__`'s return value. That's why most classes `return self`.

? What does this print?
```python
class Gate:
    def __enter__(self):
        print("open")
    def __exit__(self, exc_type, exc, tb):
        print("close")

try:
    with Gate():
        print("walk")
        raise KeyError("lost ticket")
except KeyError:
    print("help")
```
- `open`, `walk`, `help`
+ `open`, `walk`, `close`, `help`
- `open`, `walk`, `help`, `close`
> `__exit__` runs as soon as the block ends, even by an error. Then the error reaches the outer `except`.

? In a `@contextmanager` function, where should clean-up code go so it runs even after an error?
- Before the `yield`
- In an `else` block after the `yield`
+ In a `finally` block around the `yield`
> An error inside the `with` block is raised at the `yield`, so only `finally` is guaranteed to run.
