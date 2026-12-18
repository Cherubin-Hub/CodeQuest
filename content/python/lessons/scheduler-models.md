---
title: Step 1: Typed Task Models
kind: theory_practice
xp: 15
---
=== theory
Welcome to your Expert project: a **Task Scheduler**! Over four steps you'll build the engine behind a to-do runner: typed task models, a priority queue with its own tests, a command-line interface with logging, and finally running due tasks at the same time with `asyncio`.

Every good engine starts with solid data. A dataclass gives you a typed record in a few lines, an `Enum` keeps priorities to a fixed set, and `__post_init__` refuses bad values the moment an object is created:

```python
@dataclass
class Booking:
    guest: str
    nights: int = 1

    def __post_init__(self) -> None:
        if self.nights < 1:
            raise ValueError("nights must be at least 1")
```
=== task
Below the `# Step 1` comment:

1. Create an `Enum` called `Priority` with the members `HIGH = 1`, `NORMAL = 2` and `LOW = 3`, in that order.
2. Create a `@dataclass` called `Task` with these typed fields, in order: `name: str`, `priority: Priority` (default `Priority.NORMAL`), `due: int` (minutes from now, default `0`) and `duration: float` (seconds of work, default `1.0`).
3. In `__post_init__`, raise `ValueError` with these exact messages, checked in this order:
   - `name can't be empty` if the name is empty or only spaces,
   - `due must be 0 or more` if `due` is negative,
   - `duration must be positive` if `duration` is `0` or less.
4. Give `Task` a `__str__` that returns `[<PRIORITY NAME>] <name> (due <due>)`, for example `[HIGH] Back up database (due 5)`.
5. Print these two tasks, then try to create `Task("Rotate keys", due=-1)` and print `Rejected: <message>` when it raises:
   - `Task("Back up database", Priority.HIGH, due=5)`
   - `Task("Clean temp files", Priority.LOW, due=30, duration=2.5)`

Expected output:

```
[HIGH] Back up database (due 5)
[LOW] Clean temp files (due 30)
Rejected: due must be 0 or more
```
=== hint
`self.priority.name` gives `"HIGH"`. To test for an empty name, `not self.name.strip()` catches both `""` and `"   "`.
=== starter
# Task Scheduler
from dataclasses import dataclass
from enum import Enum


# Step 1: create the Priority enum and the Task dataclass, then print the demo

=== solution
# Task Scheduler
from dataclasses import dataclass
from enum import Enum


class Priority(Enum):
    HIGH = 1
    NORMAL = 2
    LOW = 3


@dataclass
class Task:
    name: str
    priority: Priority = Priority.NORMAL
    due: int = 0
    duration: float = 1.0

    def __post_init__(self) -> None:
        if not self.name.strip():
            raise ValueError("name can't be empty")
        if self.due < 0:
            raise ValueError("due must be 0 or more")
        if self.duration <= 0:
            raise ValueError("duration must be positive")

    def __str__(self) -> str:
        return f"[{self.priority.name}] {self.name} (due {self.due})"


print(Task("Back up database", Priority.HIGH, due=5))
print(Task("Clean temp files", Priority.LOW, due=30, duration=2.5))
try:
    Task("Rotate keys", due=-1)
except ValueError as err:
    print(f"Rejected: {err}")
=== tests
expr | Priority has HIGH, NORMAL and LOW | [(p.name, p.value) for p in Priority] == [("HIGH", 1), ("NORMAL", 2), ("LOW", 3)]
expr | Task has the right fields and defaults | (lambda t: t.priority is Priority.NORMAL and t.due == 0 and t.duration == 1.0)(Task("Oil hinges")) and Task("Dust", Priority.LOW, 4, 0.5) == Task(name="Dust", priority=Priority.LOW, due=4, duration=0.5)
expr | Task refuses bad values with the right messages | (lambda t: t.assertRaisesRegex(ValueError, "name can't be empty", Task, "   ") is None and t.assertRaisesRegex(ValueError, "due must be 0 or more", Task, "Mop", due=-3) is None and t.assertRaisesRegex(ValueError, "duration must be positive", Task, "Mop", duration=0) is None)(__import__("unittest").TestCase())
expr | str() shows priority, name and due | str(Task("Feed fish", Priority.LOW, due=12)) == "[LOW] Feed fish (due 12)"
code | Uses @dataclass | /@dataclass/
output | Prints the two tasks and the rejection | [HIGH] Back up database (due 5)\n[LOW] Clean temp files (due 30)\nRejected: due must be 0 or more
