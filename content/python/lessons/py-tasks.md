---
title: Background Jobs with create_task()
kind: theory_practice
---
=== theory
`gather()` waits for a whole group at once. Sometimes you'd rather **start** a job now, do something else, and pick up its result later. `asyncio.create_task()` wraps a coroutine in a **Task** and schedules it on the event loop straight away:

```python
async def charge(scooter: str, seconds: int) -> str:
    await asyncio.sleep(seconds)
    return f"{scooter} charged"


async def main() -> None:
    task = asyncio.create_task(charge("Scooter 7", 4))
    print("Charging started")
    await asyncio.sleep(1)        # other work while it charges
    print("Paperwork done")
    print(await task)             # now wait for the result
```

```
Charging started
Paperwork done
Scooter 7 charged
```

The whole thing takes 4 seconds, not 5, because the paperwork overlapped with the charging.

- A task starts running the next time your code `await`s something, not on the `create_task()` line itself.
- `await task` gives you the task's return value, or raises its exception. Awaiting a task that already finished returns at once.
- `task.done()` tells you whether it has finished.
- Keep a reference to every task you create, in a variable or a list. The event loop only holds weak references, so a forgotten task can disappear before it finishes.
=== task
A bakery opens for the day. `bake()` and `prep_counter()` are written for you.

1. Write `async def open_bakery(orders: dict[str, int]) -> list[str]`:
   - **first**, start one task per order with `asyncio.create_task(bake(item, seconds))`, keeping them in a list
   - then `await prep_counter()`
   - then await each task in order and return the list of their results
2. In `main()`, call `open_bakery(ORDERS)`, print the returned list, then print `Open after 4.0 s` using the measured time (`:.1f`).

Don't use `gather()` in this lesson: practise awaiting the tasks yourself.

Expected output:

```
Counter wiped
bagels out of the oven
sourdough out of the oven
['sourdough ready', 'bagels ready']
Open after 4.0 s
```
=== hint
Create all the tasks with a comprehension before the first `await`. Afterwards, `await task` inside a loop collects each result.
=== starter
import asyncio

ORDERS = {"sourdough": 4, "bagels": 2}


async def bake(item: str, seconds: int) -> str:
    await asyncio.sleep(seconds)
    print(f"{item} out of the oven")
    return f"{item} ready"


async def prep_counter() -> None:
    await asyncio.sleep(1)
    print("Counter wiped")


async def open_bakery(orders: dict[str, int]) -> list[str]:
    # Your code here
    return []


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    # Your code here


if __name__ == "__main__":
    asyncio.run(main())
=== solution
import asyncio

ORDERS = {"sourdough": 4, "bagels": 2}


async def bake(item: str, seconds: int) -> str:
    await asyncio.sleep(seconds)
    print(f"{item} out of the oven")
    return f"{item} ready"


async def prep_counter() -> None:
    await asyncio.sleep(1)
    print("Counter wiped")


async def open_bakery(orders: dict[str, int]) -> list[str]:
    tasks = [asyncio.create_task(bake(item, seconds)) for item, seconds in orders.items()]
    await prep_counter()
    results = []
    for task in tasks:
        results.append(await task)
    return results


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    print(await open_bakery(ORDERS))
    print(f"Open after {loop.time() - start:.1f} s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | open_bakery() returns the results in order | asyncio.run(open_bakery({"rolls": 1, "pie": 3})) == ["rolls ready", "pie ready"]
expr | Everything bakes while the counter is prepped | asyncio.run(asyncio.wait_for(open_bakery({"scones": 2, "tarts": 2}), timeout=2.5)) == ["scones ready", "tarts ready"]
code | Uses asyncio.create_task() | /asyncio\.create_task\s*\(/
nocode | Awaits the tasks without gather() | /gather/
output | Prints the bakery log | Counter wiped\nbagels out of the oven\nsourdough out of the oven\n['sourdough ready', 'bagels ready']\nOpen after 4.0 s
=== quiz
? What does this print?
```python
async def ping() -> str:
    print("ping ran")
    return "pong"

async def main() -> None:
    task = asyncio.create_task(ping())
    print("task created")
    print(await task)

asyncio.run(main())
```
+ `task created`, then `ping ran`, then `pong`
- `ping ran`, then `task created`, then `pong`
- `task created`, then `pong`
> The task is scheduled, but it only starts when `main()` pauses at `await task`. So `task created` prints first.

? Why should you keep a reference to every task you create?
- Tasks run faster when they're stored in a variable
+ The event loop only keeps weak references, so an unreferenced task can be cleaned up before it finishes
- `create_task()` raises an error if its result isn't assigned
> Store tasks in a variable or list until you've awaited them, so nothing deletes them halfway through.

? What happens when you `await` a task that has already finished?
- The coroutine runs a second time
+ You get its result straight away
- It raises `RuntimeError`
> A finished task remembers its result (or exception). Awaiting it just hands that back.
