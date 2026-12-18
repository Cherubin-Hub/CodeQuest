---
title: Step 3: A Command-Line Interface
kind: theory_practice
xp: 15
---
=== theory
A scheduler is usually driven from a terminal: `scheduler add "Water plants" --due 10`. `argparse` subcommands give each command its own arguments, and `parse_args([...])` lets you feed it a list instead of the real command line, which is perfect for testing.

```python
parser = argparse.ArgumentParser(prog="greenhouse")
commands = parser.add_subparsers(dest="command", required=True)
water = commands.add_parser("water")
water.add_argument("plant")
water.add_argument("--litres", type=float, default=0.5)
args = parser.parse_args(["water", "Fern", "--litres", "2"])
print(args.command, args.plant, args.litres)   # water Fern 2.0
```

Two more Expert habits join in: a family of **custom exceptions**, so callers can catch every scheduler problem with one `except SchedulerError`, and a named **logger** that records what happened without cluttering the return values.
=== task
Add `import argparse`, `import logging` and `import sys` to the imports at the top. Then, below the `# Step 3` comment:

1. Create `SchedulerError(Exception)` and two subclasses: `DuplicateTaskError` and `EmptyQueueError`.
2. Create `logger = logging.getLogger("scheduler")`.
3. Write `build_parser() -> argparse.ArgumentParser` with `prog="scheduler"` and three subcommands (stored in `dest="command"`):
   - `add` with a positional `name`, `--priority` (choices `high`, `normal`, `low`; default `normal`), `--due` (`int`, default `0`) and `--duration` (`float`, default `1.0`),
   - `next` and `list`, with no arguments.
4. Write `run_command(queue: TaskQueue, argv: list[str]) -> str` that parses `argv` with `build_parser()` and then:
   - `add`: if a task with that name is already queued, log the warning `duplicate task <name>` and raise `DuplicateTaskError("task already queued: <name>")`. Otherwise build the `Task` (use `Priority[args.priority.upper()]`), push it, log the info message `added <name>` and return `Added <task>`.
   - `next`: if the queue is empty, raise `EmptyQueueError("no tasks waiting")`. Otherwise pop the task, log the info message `next task <name>` and return `Next: <task>`.
   - `list`: return `Queue: ` followed by the queued names joined with `, `.
5. Configure logging with `logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s", stream=sys.stdout)`.
6. Create `queue = TaskQueue()` and run each of these commands with `run_command`, printing the result, or `Error: <message>` for any `SchedulerError`:

```python
commands = [
    ["add", "Water plants", "--priority", "high", "--due", "10"],
    ["add", "Send newsletter", "--due", "5", "--duration", "3"],
    ["add", "Water plants", "--due", "20"],
    ["list"],
    ["next"],
    ["next"],
    ["next"],
]
```

Expected output:

```
[HIGH] Back up database (due 5)
[LOW] Clean temp files (due 30)
Rejected: due must be 0 or more
Ran 3 tests: 0 failed, 0 errors
INFO scheduler: added Water plants
Added [HIGH] Water plants (due 10)
INFO scheduler: added Send newsletter
Added [NORMAL] Send newsletter (due 5)
WARNING scheduler: duplicate task Water plants
Error: task already queued: Water plants
Queue: Send newsletter, Water plants
INFO scheduler: next task Send newsletter
Next: [NORMAL] Send newsletter (due 5)
INFO scheduler: next task Water plants
Next: [HIGH] Water plants (due 10)
Error: no tasks waiting
```
=== hint
`queue.names()` from step 2 tells you whether a name is already queued, and `if not queue:` works because `TaskQueue` has `__len__`.
=== starter
# Task Scheduler
import heapq
import io
import unittest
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


class TaskQueue:
    def __init__(self) -> None:
        self._heap: list[tuple[int, int, int, Task]] = []
        self._added = 0

    def push(self, task: Task) -> None:
        entry = (task.due, task.priority.value, self._added, task)
        heapq.heappush(self._heap, entry)
        self._added += 1

    def pop(self) -> Task:
        if not self._heap:
            raise IndexError("queue is empty")
        return heapq.heappop(self._heap)[-1]

    def peek(self) -> Task | None:
        return self._heap[0][-1] if self._heap else None

    def names(self) -> list[str]:
        return [entry[-1].name for entry in sorted(self._heap)]

    def __len__(self) -> int:
        return len(self._heap)


class TestTaskQueue(unittest.TestCase):
    def test_earliest_due_first(self) -> None:
        queue = TaskQueue()
        queue.push(Task("Later", due=9))
        queue.push(Task("Sooner", due=2))
        self.assertEqual(queue.pop().name, "Sooner")

    def test_priority_breaks_ties(self) -> None:
        queue = TaskQueue()
        queue.push(Task("Low", Priority.LOW, due=4))
        queue.push(Task("High", Priority.HIGH, due=4))
        self.assertEqual(queue.names(), ["High", "Low"])

    def test_pop_empty_raises(self) -> None:
        with self.assertRaises(IndexError):
            TaskQueue().pop()


suite = unittest.TestLoader().loadTestsFromTestCase(TestTaskQueue)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")


# Step 3: add import argparse, logging and sys at the top, then build the CLI

=== solution
# Task Scheduler
import argparse
import heapq
import io
import logging
import sys
import unittest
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


class TaskQueue:
    def __init__(self) -> None:
        self._heap: list[tuple[int, int, int, Task]] = []
        self._added = 0

    def push(self, task: Task) -> None:
        entry = (task.due, task.priority.value, self._added, task)
        heapq.heappush(self._heap, entry)
        self._added += 1

    def pop(self) -> Task:
        if not self._heap:
            raise IndexError("queue is empty")
        return heapq.heappop(self._heap)[-1]

    def peek(self) -> Task | None:
        return self._heap[0][-1] if self._heap else None

    def names(self) -> list[str]:
        return [entry[-1].name for entry in sorted(self._heap)]

    def __len__(self) -> int:
        return len(self._heap)


class TestTaskQueue(unittest.TestCase):
    def test_earliest_due_first(self) -> None:
        queue = TaskQueue()
        queue.push(Task("Later", due=9))
        queue.push(Task("Sooner", due=2))
        self.assertEqual(queue.pop().name, "Sooner")

    def test_priority_breaks_ties(self) -> None:
        queue = TaskQueue()
        queue.push(Task("Low", Priority.LOW, due=4))
        queue.push(Task("High", Priority.HIGH, due=4))
        self.assertEqual(queue.names(), ["High", "Low"])

    def test_pop_empty_raises(self) -> None:
        with self.assertRaises(IndexError):
            TaskQueue().pop()


suite = unittest.TestLoader().loadTestsFromTestCase(TestTaskQueue)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")


class SchedulerError(Exception):
    """Base class for every scheduler problem."""


class DuplicateTaskError(SchedulerError):
    """A task with that name is already queued."""


class EmptyQueueError(SchedulerError):
    """There is no task to hand out."""


logger = logging.getLogger("scheduler")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="scheduler")
    commands = parser.add_subparsers(dest="command", required=True)
    add = commands.add_parser("add")
    add.add_argument("name")
    add.add_argument("--priority", choices=["high", "normal", "low"], default="normal")
    add.add_argument("--due", type=int, default=0)
    add.add_argument("--duration", type=float, default=1.0)
    commands.add_parser("next")
    commands.add_parser("list")
    return parser


def run_command(queue: TaskQueue, argv: list[str]) -> str:
    args = build_parser().parse_args(argv)
    if args.command == "add":
        if args.name in queue.names():
            logger.warning("duplicate task %s", args.name)
            raise DuplicateTaskError(f"task already queued: {args.name}")
        priority = Priority[args.priority.upper()]
        task = Task(args.name, priority, args.due, args.duration)
        queue.push(task)
        logger.info("added %s", task.name)
        return f"Added {task}"
    if args.command == "next":
        if not queue:
            raise EmptyQueueError("no tasks waiting")
        task = queue.pop()
        logger.info("next task %s", task.name)
        return f"Next: {task}"
    return "Queue: " + ", ".join(queue.names())


logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
queue = TaskQueue()
commands = [
    ["add", "Water plants", "--priority", "high", "--due", "10"],
    ["add", "Send newsletter", "--due", "5", "--duration", "3"],
    ["add", "Water plants", "--due", "20"],
    ["list"],
    ["next"],
    ["next"],
    ["next"],
]
for argv in commands:
    try:
        print(run_command(queue, argv))
    except SchedulerError as err:
        print(f"Error: {err}")
=== tests
expr | build_parser() parses add with its defaults | (lambda a: a.command == "add" and a.name == "Dust shelves" and a.priority == "normal" and a.due == 7 and a.duration == 1.0)(build_parser().parse_args(["add", "Dust shelves", "--due", "7"]))
expr | The errors share the SchedulerError base class | issubclass(DuplicateTaskError, SchedulerError) and issubclass(EmptyQueueError, SchedulerError) and issubclass(SchedulerError, Exception)
expr | run_command() adds tasks and lists them | (lambda q: run_command(q, ["add", "Mop floor", "--priority", "low", "--due", "3"]) == "Added [LOW] Mop floor (due 3)" and run_command(q, ["add", "Polish", "--due", "1"]) == "Added [NORMAL] Polish (due 1)" and run_command(q, ["list"]) == "Queue: Polish, Mop floor")(TaskQueue())
expr | run_command() raises DuplicateTaskError and EmptyQueueError | (lambda q, t: (run_command(q, ["add", "Mop"]), t.assertRaisesRegex(DuplicateTaskError, "task already queued: Mop", run_command, q, ["add", "Mop"]))[1] is None and run_command(q, ["next"]) == "Next: [NORMAL] Mop (due 0)" and t.assertRaisesRegex(EmptyQueueError, "no tasks waiting", run_command, q, ["next"]) is None)(TaskQueue(), __import__("unittest").TestCase())
code | Uses argparse subcommands | /add_subparsers\s*\(/
output | Prints the command results and log lines | [HIGH] Back up database (due 5)\n[LOW] Clean temp files (due 30)\nRejected: due must be 0 or more\nRan 3 tests: 0 failed, 0 errors\nINFO scheduler: added Water plants\nAdded [HIGH] Water plants (due 10)\nINFO scheduler: added Send newsletter\nAdded [NORMAL] Send newsletter (due 5)\nWARNING scheduler: duplicate task Water plants\nError: task already queued: Water plants\nQueue: Send newsletter, Water plants\nINFO scheduler: next task Send newsletter\nNext: [NORMAL] Send newsletter (due 5)\nINFO scheduler: next task Water plants\nNext: [HIGH] Water plants (due 10)\nError: no tasks waiting
