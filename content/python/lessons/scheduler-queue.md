---
title: Step 2: A Tested Priority Queue
kind: theory_practice
xp: 15
---
=== theory
The scheduler must always hand out the most pressing task: the one due soonest, and among those the highest priority. A heap does that in `O(log n)` per push and pop.

Store tuples, because tuples compare item by item. Add a running counter before the task itself: two tasks with the same due time and priority then compare by counter, so Python never tries to compare two `Task` objects (which would raise `TypeError`).

```python
heapq.heappush(heap, (task.due, task.priority.value, counter, task))
```

A queue everyone relies on deserves tests. Write a small `unittest.TestCase` next to it and run the suite into a result, so you know the API keeps its promises as the project grows.
=== task
Add `import heapq`, `import io` and `import unittest` to the imports at the top. Then, below the `# Step 2` comment:

1. Create a class `TaskQueue` with:
   - `push(task: Task) -> None`: push `(task.due, task.priority.value, counter, task)` onto a heap with `heapq.heappush`, where `counter` goes up by one for every push.
   - `pop() -> Task`: remove and return the next task (earliest `due`, then highest priority, then first added). Raise `IndexError("queue is empty")` if there's nothing to pop.
   - `peek() -> Task | None`: return the next task without removing it, or `None` if the queue is empty.
   - `names() -> list[str]`: the names of all queued tasks in the order they would be popped, without removing them.
   - `__len__()`: the number of queued tasks.
2. Create `TestTaskQueue(unittest.TestCase)` with **3** test methods: for example, earliest due pops first, priority breaks a tie, and popping an empty queue raises `IndexError`.
3. Run it and print the summary like this:

```python
suite = unittest.TestLoader().loadTestsFromTestCase(TestTaskQueue)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Ran {result.testsRun} tests: {len(result.failures)} failed, {len(result.errors)} errors")
```

Expected output (with 3 tests):

```
[HIGH] Back up database (due 5)
[LOW] Clean temp files (due 30)
Rejected: due must be 0 or more
Ran 3 tests: 0 failed, 0 errors
```
=== hint
`heapq.heappop(self._heap)[-1]` gives back just the task. For `names()`, `sorted(self._heap)` lists the entries in pop order without touching the heap.
=== starter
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


# Step 2: add import heapq, io and unittest at the top, then build TaskQueue and TestTaskQueue

=== solution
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
=== tests
expr | pop() returns the earliest due task first | (lambda q: (q.push(Task("Late", due=30)), q.push(Task("Early", due=3)), q.push(Task("Mid", due=12)), [q.pop().name for _ in range(3)])[-1] == ["Early", "Mid", "Late"] and len(q) == 0)(TaskQueue())
expr | Priority breaks ties, then the order they were added | (lambda q: (q.push(Task("B", Priority.LOW, 5)), q.push(Task("A", Priority.HIGH, 5)), q.push(Task("C", Priority.LOW, 5)), q.names())[-1] == ["A", "B", "C"] and len(q) == 3)(TaskQueue())
expr | peek() looks without removing, pop() on empty raises IndexError | (lambda q, t: q.peek() is None and t.assertRaisesRegex(IndexError, "queue is empty", q.pop) is None and (q.push(Task("Solo", due=1)), q.peek().name == "Solo" and len(q) == 1)[1])(TaskQueue(), __import__("unittest").TestCase())
expr | TestTaskQueue has 3 passing tests | (lambda r: r.testsRun >= 3 and r.wasSuccessful())(__import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestTaskQueue)))
code | Uses heapq.heappush | /heapq\.heappush\s*\(/
output | Prints the demo and the test summary | [HIGH] Back up database (due 5)\n[LOW] Clean temp files (due 30)\nRejected: due must be 0 or more\nRan 3 tests: 0 failed, 0 errors
