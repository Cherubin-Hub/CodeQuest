---
title: Step 4: Running Tasks Concurrently
kind: theory_practice
xp: 15
---
=== theory
Time to actually run the work! Tasks spend most of their time waiting (on disks, networks, printers), so `asyncio` can run every due task at once and the batch takes only as long as the slowest one.

One runaway task shouldn't hold everyone up, so wrap each in a time limit:

```python
async def brew(order: str, seconds: float) -> str:
    try:
        async with asyncio.timeout(2):
            await asyncio.sleep(seconds)
    except TimeoutError:
        return f"{order}: too slow"
    return f"{order}: ready"
```

`asyncio.gather(*coroutines)` runs them together and returns the results in the **same order** you passed them in, whichever finishes first. In the lesson sandbox the sleeps are fast-forwarded, but `loop.time()` still reports the simulated seconds.
=== task
Add `import asyncio` to the imports at the top. Then, below the `# Step 4` comment:

1. Write `async def run_task(task: Task, limit: float) -> str` that awaits `asyncio.sleep(task.duration)` inside `asyncio.timeout(limit)`. Return `<name>: done in <duration>s`, or, if it times out, log the warning `<name> timed out` and return `<name>: timed out`.
2. Write `async def run_due(queue: TaskQueue, now: int, limit: float) -> list[str]` that pops every task whose `due` is `<= now` (in queue order), runs them all **concurrently** with `asyncio.gather`, and returns the list of results.
3. Add these tasks to `queue` with `run_command` (don't print the return values):

```python
["add", "Feed fish", "--priority", "high", "--due", "2", "--duration", "2"],
["add", "Backup photos", "--due", "8", "--duration", "4"],
["add", "Sweep porch", "--priority", "high", "--due", "8"],
["add", "Archive logs", "--due", "60"],
```

4. Write `async def main() -> None` that records `start = loop.time()` (with `loop = asyncio.get_running_loop()`), awaits `run_due(queue, now=10, limit=3)`, prints each result, then prints `Finished <count> tasks in <seconds>s` (seconds with 1 decimal) and `Still queued: <names joined with ", ">`. Run it with `asyncio.run(main())`.

The new part of the output (after step 3's lines) is:

```
INFO scheduler: added Feed fish
INFO scheduler: added Backup photos
INFO scheduler: added Sweep porch
INFO scheduler: added Archive logs
WARNING scheduler: Backup photos timed out
Feed fish: done in 2.0s
Sweep porch: done in 1.0s
Backup photos: timed out
Finished 3 tasks in 3.0s
Still queued: Archive logs
```

Run one after another, these would take 6.0 seconds. Together, the batch finishes when the 3-second limit stops `Backup photos`.
=== hint
Collect the due tasks with `while queue and queue.peek().due <= now:`, then `await asyncio.gather(*(run_task(t, limit) for t in due))`.
=== starter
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


# Step 4: add import asyncio at the top, then run the due tasks concurrently

=== solution
# Task Scheduler
import argparse
import asyncio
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


async def run_task(task: Task, limit: float) -> str:
    try:
        async with asyncio.timeout(limit):
            await asyncio.sleep(task.duration)
    except TimeoutError:
        logger.warning("%s timed out", task.name)
        return f"{task.name}: timed out"
    return f"{task.name}: done in {task.duration}s"


async def run_due(queue: TaskQueue, now: int, limit: float) -> list[str]:
    due: list[Task] = []
    while queue and queue.peek().due <= now:
        due.append(queue.pop())
    return list(await asyncio.gather(*(run_task(task, limit) for task in due)))


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    results = await run_due(queue, now=10, limit=3)
    for line in results:
        print(line)
    print(f"Finished {len(results)} tasks in {loop.time() - start:.1f}s")
    print(f"Still queued: {', '.join(queue.names())}")


for argv in [
    ["add", "Feed fish", "--priority", "high", "--due", "2", "--duration", "2"],
    ["add", "Backup photos", "--due", "8", "--duration", "4"],
    ["add", "Sweep porch", "--priority", "high", "--due", "8"],
    ["add", "Archive logs", "--due", "60"],
]:
    run_command(queue, argv)
asyncio.run(main())
=== tests
expr | run_task() finishes a quick task | __import__("asyncio").run(run_task(Task("Quick", duration=0.5), 2)) == "Quick: done in 0.5s"
expr | run_task() stops a task that takes too long | __import__("asyncio").run(run_task(Task("Slow", duration=9), 2)) == "Slow: timed out"
expr | run_due() runs only the due tasks, in queue order | (lambda q: (q.push(Task("Later", due=50)), q.push(Task("B", Priority.LOW, 1)), q.push(Task("A", Priority.HIGH, 1)), __import__("asyncio").run(run_due(q, 10, 5)))[-1] == ["A: done in 1.0s", "B: done in 1.0s"] and q.names() == ["Later"])(TaskQueue())
code | Runs the tasks with asyncio.gather | /asyncio\.gather\s*\(/
code | Uses a time limit | /asyncio\.(timeout|wait_for)\s*\(/
output | Prints the whole scheduler run | [HIGH] Back up database (due 5)\n[LOW] Clean temp files (due 30)\nRejected: due must be 0 or more\nRan 3 tests: 0 failed, 0 errors\nINFO scheduler: added Water plants\nAdded [HIGH] Water plants (due 10)\nINFO scheduler: added Send newsletter\nAdded [NORMAL] Send newsletter (due 5)\nWARNING scheduler: duplicate task Water plants\nError: task already queued: Water plants\nQueue: Send newsletter, Water plants\nINFO scheduler: next task Send newsletter\nNext: [NORMAL] Send newsletter (due 5)\nINFO scheduler: next task Water plants\nNext: [HIGH] Water plants (due 10)\nError: no tasks waiting\nINFO scheduler: added Feed fish\nINFO scheduler: added Backup photos\nINFO scheduler: added Sweep porch\nINFO scheduler: added Archive logs\nWARNING scheduler: Backup photos timed out\nFeed fish: done in 2.0s\nSweep porch: done in 1.0s\nBackup photos: timed out\nFinished 3 tasks in 3.0s\nStill queued: Archive logs
