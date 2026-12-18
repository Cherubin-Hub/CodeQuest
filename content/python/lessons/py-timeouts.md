---
title: Timeouts
kind: theory_practice
---
=== theory
A server that never answers shouldn't freeze your whole program. asyncio gives you two ways to put a limit on waiting. Both raise the built-in `TimeoutError` when time runs out, and both **cancel** the unfinished work so it stops running.

`asyncio.wait_for()` limits one awaitable:

```python
async def fetch_menu(cafe: str, seconds: float) -> str:
    await asyncio.sleep(seconds)
    return f"{cafe} menu"


async def main() -> None:
    try:
        menu = await asyncio.wait_for(fetch_menu("Bean There", 5), timeout=2)
    except TimeoutError:
        menu = "menu unavailable"
    print(menu)                       # menu unavailable, after 2 s
```

`async with asyncio.timeout(...)` limits a whole block, however many awaits it holds:

```python
async def two_menus() -> None:
    try:
        async with asyncio.timeout(3):
            first = await fetch_menu("Daily Grind", 1)
            second = await fetch_menu("Grindhouse", 1)
        print(first, "and", second)   # finished in 2 s: under the limit
    except TimeoutError:
        print("Too slow, skipping menus")
```

The limit is in seconds. Put the `try` **outside** the `async with` block: the `TimeoutError` comes out of the block when it closes. Since Python 3.11, `asyncio.TimeoutError` is just another name for the built-in `TimeoutError`, so catch that one.
=== task
A space station checks in with its modules. `ping()` is written for you: it waits `delay` seconds and returns `"pong"`.

1. Write `async def check(module: str, delay: float, limit: float) -> str`. Use `asyncio.wait_for()` to await `ping(module, delay)` with `timeout=limit`.
   - On success return `"<module>: pong"`.
   - On `TimeoutError` return `"<module>: no reply after <limit>s"`.
2. In `main()`, the loop already prints `check()` for each module with a 2-second limit. After the loop, print `Elapsed: 3.5s` using the measured time (`:.1f`).
3. Then, using `async with asyncio.timeout(3):`, await `ping("Solar array", 10)` and print `Solar array aligned`. When it times out, print `Solar array: gave up after 3s` instead.

Expected output:

```
Lab: pong
Hab: no reply after 2s
Dock: pong
Elapsed: 3.5s
Solar array: gave up after 3s
```
=== hint
The elapsed time is 0.5 + 2 + 1 seconds: `wait_for()` stops waiting for the Hab at the 2-second limit, even though its ping would take 4.
=== starter
import asyncio

MODULES = [("Lab", 0.5), ("Hab", 4), ("Dock", 1)]


async def ping(module: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return "pong"


async def check(module: str, delay: float, limit: float) -> str:
    # Your code here
    return f"{module}: pong"


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    for module, delay in MODULES:
        print(await check(module, delay, 2))
    # Your code here: print the elapsed time, then align the solar array


if __name__ == "__main__":
    asyncio.run(main())
=== solution
import asyncio

MODULES = [("Lab", 0.5), ("Hab", 4), ("Dock", 1)]


async def ping(module: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return "pong"


async def check(module: str, delay: float, limit: float) -> str:
    try:
        reply = await asyncio.wait_for(ping(module, delay), timeout=limit)
    except TimeoutError:
        return f"{module}: no reply after {limit}s"
    return f"{module}: {reply}"


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    for module, delay in MODULES:
        print(await check(module, delay, 2))
    print(f"Elapsed: {loop.time() - start:.1f}s")

    try:
        async with asyncio.timeout(3):
            await ping("Solar array", 10)
            print("Solar array aligned")
    except TimeoutError:
        print("Solar array: gave up after 3s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | check() reports a reply within the limit | asyncio.run(check("Airlock", 0.5, 1)) == "Airlock: pong"
expr | check() gives up when the limit runs out | asyncio.run(check("Airlock", 5, 1)) == "Airlock: no reply after 1s"
expr | check() stops waiting at the limit | asyncio.run(asyncio.wait_for(check("Galley", 30, 2), timeout=3)) == "Galley: no reply after 2s"
code | Uses asyncio.wait_for() | /asyncio\.wait_for\s*\(/
code | Uses async with asyncio.timeout() | /async\s+with\s+asyncio\.timeout\s*\(/
output | Prints the station log | Lab: pong\nHab: no reply after 2s\nDock: pong\nElapsed: 3.5s\nSolar array: gave up after 3s
=== quiz
? What does this print?
```python
async def slow() -> str:
    await asyncio.sleep(5)
    return "done"

async def main() -> None:
    try:
        print(await asyncio.wait_for(slow(), timeout=1))
    except TimeoutError:
        print("timed out")

asyncio.run(main())
```
- `done`
+ `timed out`
- `done`, then `timed out`
> `slow()` needs 5 seconds but only gets 1, so `wait_for()` cancels it and raises `TimeoutError`.

? What happens to the coroutine inside `wait_for()` when the time runs out?
+ It's cancelled, so it stops running
- It keeps running in the background and its result is thrown away
- It's restarted from the beginning
> Both `wait_for()` and `asyncio.timeout()` cancel the unfinished work before raising `TimeoutError`.

? Which tool fits best when you want **one** time limit around several awaits in a row?
- `asyncio.wait_for()` around each await
+ `async with asyncio.timeout(...):` around the whole block
- `asyncio.sleep()` before the first await
> `asyncio.timeout()` puts a single limit on everything inside the block. `wait_for()` limits one awaitable at a time.
