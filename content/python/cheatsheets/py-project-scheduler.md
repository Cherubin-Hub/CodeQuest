## Typed, validated models
```python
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
        if self.due < 0:
            raise ValueError("due must be 0 or more")
```

## Priority queue with a tie-breaker
```python
entry = (task.due, task.priority.value, counter, task)
heapq.heappush(heap, entry)          # counter: tasks are never compared
task = heapq.heappop(heap)[-1]
names = [e[-1].name for e in sorted(heap)]   # pop order, heap untouched
```

## Run a test suite quietly
```python
suite = unittest.TestLoader().loadTestsFromTestCase(TestTaskQueue)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
result.testsRun, result.failures, result.errors, result.wasSuccessful()
```

## argparse subcommands
```python
parser = argparse.ArgumentParser(prog="scheduler")
commands = parser.add_subparsers(dest="command", required=True)
add = commands.add_parser("add")
add.add_argument("name")
add.add_argument("--priority", choices=["high", "normal", "low"], default="normal")
add.add_argument("--due", type=int, default=0)
args = parser.parse_args(["add", "Water plants", "--due", "10"])
Priority[args.priority.upper()]      # "high" -> Priority.HIGH
```

## Error family and logging
```python
class SchedulerError(Exception): ...
class DuplicateTaskError(SchedulerError): ...

logger = logging.getLogger("scheduler")
logger.warning("duplicate task %s", name)

try:
    run_command(queue, argv)
except SchedulerError as err:      # catches every subclass
    print(f"Error: {err}")
```

## Concurrent work with a time limit
```python
async def run_task(task: Task, limit: float) -> str:
    try:
        async with asyncio.timeout(limit):
            await asyncio.sleep(task.duration)
    except TimeoutError:
        return f"{task.name}: timed out"
    return f"{task.name}: done"

results = await asyncio.gather(*(run_task(t, 3) for t in due))   # same order as due
```
