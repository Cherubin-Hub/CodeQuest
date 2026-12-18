---
title: Recap: Special Methods
kind: mastery
---
=== theory
Special methods let your objects act like built-in values:

- `__str__` and `__repr__` control printing.
- `__eq__` and `__hash__` give value equality and let objects live in sets.
- `__lt__` with `@total_ordering` makes them sortable and comparable.
- `__add__` and friends let them work with `+`, `-` and `*`.
- `__len__`, `__getitem__`, `__contains__`, `__iter__` and `__call__` make containers and callables.

Let's build a value class for a music festival timetable.
=== task
Write a `SetTime` class for the length of a band's set:

1. `__init__(self, minutes)` stores `minutes`.
2. `__str__` returns hours and two-digit minutes, like `1h 05m` (65 minutes) or `0h 40m`.
3. `__repr__` returns `SetTime(65)`.
4. `__eq__` and `__hash__`, both based on `minutes`.
5. `__lt__` based on `minutes`, with `@total_ordering` on the class.
6. `__add__` returns a **new** `SetTime` with the minutes added together.

Keep the given lines at the bottom. `sum(sets, SetTime(0))` starts adding from `SetTime(0)` instead of `0`. Expected output:

```
[SetTime(40), SetTime(40), SetTime(65), SetTime(90)]
1h 30m
3h 55m
3
True
```
=== hint
Use `//` and `%` to split the minutes: `self.minutes // 60` hours and `self.minutes % 60` minutes, formatted with `:02d`.
=== starter
from functools import total_ordering


class SetTime:
    def __init__(self, minutes):
        self.minutes = minutes

    # Your code here


sets = [SetTime(65), SetTime(40), SetTime(90), SetTime(40)]
print(sorted(sets))
print(max(sets))
print(sum(sets, SetTime(0)))
print(len(set(sets)))
print(SetTime(30) + SetTime(45) >= SetTime(75))
=== solution
from functools import total_ordering


@total_ordering
class SetTime:
    def __init__(self, minutes):
        self.minutes = minutes

    def __str__(self):
        return f"{self.minutes // 60}h {self.minutes % 60:02d}m"

    def __repr__(self):
        return f"SetTime({self.minutes})"

    def __eq__(self, other):
        if not isinstance(other, SetTime):
            return NotImplemented
        return self.minutes == other.minutes

    def __hash__(self):
        return hash(self.minutes)

    def __lt__(self, other):
        return self.minutes < other.minutes

    def __add__(self, other):
        return SetTime(self.minutes + other.minutes)


sets = [SetTime(65), SetTime(40), SetTime(90), SetTime(40)]
print(sorted(sets))
print(max(sets))
print(sum(sets, SetTime(0)))
print(len(set(sets)))
print(SetTime(30) + SetTime(45) >= SetTime(75))
=== tests
expr | Prints as hours and minutes | str(SetTime(125)) == "2h 05m" and str(SetTime(7)) == "0h 07m" and repr(SetTime(7)) == "SetTime(7)"
expr | + returns a new SetTime | (lambda a: isinstance(a, SetTime) and a.minutes == 45)(SetTime(20) + SetTime(25))
expr | Sorts and compares by minutes | sorted([SetTime(9), SetTime(3)])[0].minutes == 3 and SetTime(5) >= SetTime(5) and SetTime(6) > SetTime(5) and SetTime(4) == SetTime(4)
expr | Equal set times share a hash | len({SetTime(10), SetTime(10), SetTime(11)}) == 2
code | Uses total_ordering | /@\s*(functools\.)?total_ordering/
output | Prints the festival timetable stats | [SetTime(40), SetTime(40), SetTime(65), SetTime(90)]\n1h 30m\n3h 55m\n3\nTrue
