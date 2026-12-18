---
title: Errors in Concurrent Code
kind: theory_practice
---
=== theory
What happens when one of several concurrent jobs fails? That depends on the tool you used to run them.

**Plain `gather()`** raises the first exception to the code awaiting it. The other jobs are *not* cancelled: they keep running, but you lose their results.

**`gather(..., return_exceptions=True)`** never raises. A failed job puts its exception object into the results list, in that job's usual place, so you can check each result:

```python
results = await asyncio.gather(load("Main"), load("Moon"), return_exceptions=True)
for result in results:
    if isinstance(result, Exception):
        print("failed:", result)
    else:
        print(result)
```

**`asyncio.TaskGroup`** (Python 3.11+) is all-or-nothing. If any task fails, it cancels the others, waits for them, and raises an **`ExceptionGroup`** that holds every error:

```python
try:
    async with asyncio.TaskGroup() as group:
        main_task = group.create_task(load("Main"))
        moon_task = group.create_task(load("Moon"))
    print(main_task.result(), moon_task.result())   # only when all succeeded
except ExceptionGroup as errors:
    print(f"{len(errors.exceptions)} failed: {errors.exceptions[0]}")
```

The `async with` block only ends once every task is finished, so `.result()` is safe after it. Use `return_exceptions=True` when partial results are useful, and `TaskGroup` when the jobs only make sense together. (Python also has `except* ValueError:` for handling the errors in a group by type.)
=== task
A music festival app loads each stage's line-up. `load_lineup()` is written for you: after `delay` seconds it returns `"<stage>: <acts>"`, or raises `ValueError("no lineup for <stage>")` for a stage it doesn't know.

1. Write `async def load_all(stages: dict[str, int]) -> list[str]`. Use `asyncio.gather(..., return_exceptions=True)` to load every stage, then return one line per stage, in order: the result itself, or `"<stage> failed: <error>"` when the result is an exception.
2. Write `async def load_strict(stages: dict[str, int]) -> list[str]`. Use `asyncio.TaskGroup` to create one task per stage, and after the `async with` block return the list of the tasks' `.result()`. Don't catch errors inside it.
3. In `main()`, print each line of `load_all(STAGES)`. Then await `load_strict(STAGES)` inside `try`; on `ExceptionGroup`, print `Strict load failed: ` plus the group's first exception, and `Stopped after 1.0s` with the time `load_strict` took (`:.1f`).

Expected output:

```
Main: Nova, Echo
Moon failed: no lineup for Moon
Beach: Tide
Strict load failed: no lineup for Moon
Stopped after 1.0s
```

The strict load stops after 1 second, as soon as Moon fails, because the TaskGroup cancels the slower stages.
=== hint
`zip(stages, results)` pairs each stage name with its result. Check failures with `isinstance(result, Exception)`. Read the clock just before calling `load_strict()`.
=== starter
import asyncio

LINEUPS = {"Main": ["Nova", "Echo"], "Beach": ["Tide"], "Forest": ["Moss", "Fern", "Lark"]}
STAGES = {"Main": 2, "Moon": 1, "Beach": 3}


async def load_lineup(stage: str, delay: int) -> str:
    await asyncio.sleep(delay)
    if stage not in LINEUPS:
        raise ValueError(f"no lineup for {stage}")
    return f"{stage}: {', '.join(LINEUPS[stage])}"


async def load_all(stages: dict[str, int]) -> list[str]:
    # Your code here
    return []


async def load_strict(stages: dict[str, int]) -> list[str]:
    # Your code here
    return []


async def main() -> None:
    loop = asyncio.get_running_loop()
    # Your code here


if __name__ == "__main__":
    asyncio.run(main())
=== solution
import asyncio

LINEUPS = {"Main": ["Nova", "Echo"], "Beach": ["Tide"], "Forest": ["Moss", "Fern", "Lark"]}
STAGES = {"Main": 2, "Moon": 1, "Beach": 3}


async def load_lineup(stage: str, delay: int) -> str:
    await asyncio.sleep(delay)
    if stage not in LINEUPS:
        raise ValueError(f"no lineup for {stage}")
    return f"{stage}: {', '.join(LINEUPS[stage])}"


async def load_all(stages: dict[str, int]) -> list[str]:
    jobs = [load_lineup(stage, delay) for stage, delay in stages.items()]
    results = await asyncio.gather(*jobs, return_exceptions=True)
    lines = []
    for stage, result in zip(stages, results):
        if isinstance(result, Exception):
            lines.append(f"{stage} failed: {result}")
        else:
            lines.append(result)
    return lines


async def load_strict(stages: dict[str, int]) -> list[str]:
    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(load_lineup(stage, delay)) for stage, delay in stages.items()]
    return [task.result() for task in tasks]


async def main() -> None:
    loop = asyncio.get_running_loop()
    for line in await load_all(STAGES):
        print(line)

    start = loop.time()
    try:
        print(await load_strict(STAGES))
    except ExceptionGroup as errors:
        print(f"Strict load failed: {errors.exceptions[0]}")
        print(f"Stopped after {loop.time() - start:.1f}s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | load_all() keeps the good results and reports failures | asyncio.run(load_all({"Forest": 1, "Pier": 2, "Beach": 1})) == ["Forest: Moss, Fern, Lark", "Pier failed: no lineup for Pier", "Beach: Tide"]
expr | load_strict() returns every line-up when all succeed | asyncio.run(load_strict({"Beach": 2, "Main": 1})) == ["Beach: Tide", "Main: Nova, Echo"]
code | Uses return_exceptions=True | /return_exceptions\s*=\s*True/
code | Uses asyncio.TaskGroup | /asyncio\.TaskGroup\s*\(\s*\)/
output | Prints the festival log | Main: Nova, Echo\nMoon failed: no lineup for Moon\nBeach: Tide\nStrict load failed: no lineup for Moon\nStopped after 1.0s
=== quiz
? What does this print?
```python
async def check(n: int) -> int:
    if n == 2:
        raise ValueError("bad gate")
    return n * 10

async def main() -> None:
    print(await asyncio.gather(check(1), check(2), return_exceptions=True))

asyncio.run(main())
```
- `[10, 20]`
+ `[10, ValueError('bad gate')]`
- `[10]`
- It raises `ValueError: bad gate`
> With `return_exceptions=True`, the exception object takes the failed job's place in the list instead of being raised.

? One task in an `asyncio.TaskGroup` raises an error. What happens to the other tasks that are still running?
- They keep running, and their results are returned
+ They are cancelled, and the error comes out wrapped in an `ExceptionGroup`
- They are restarted
> A TaskGroup is all-or-nothing: the first failure cancels the rest, and every error is collected into an `ExceptionGroup`.

? With **plain** `asyncio.gather()` (no `return_exceptions`), one coroutine raises. What does the awaiting code see?
+ The first exception is raised, and the other coroutines are not cancelled
- An `ExceptionGroup` with every error
- A list with `None` in the failed coroutine's place
> Plain `gather()` passes the first exception straight up. The others keep running, but their results are lost to you.
