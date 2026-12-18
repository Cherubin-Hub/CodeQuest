---
title: Async Functions and await
kind: theory_practice
---
=== theory
Many programs spend most of their time **waiting**: for a web server to answer, a download to finish, a sensor to reply. `asyncio` lets one program juggle lots of waits at once. It starts with two keywords:

```python
import asyncio


async def steep(tea: str, seconds: int) -> str:
    print(f"Steeping {tea}...")
    await asyncio.sleep(seconds)   # pause here; other work could run
    return f"{tea} is ready"


async def main() -> None:
    message = await steep("oolong", 3)
    print(message)


asyncio.run(main())
```

- `async def` defines a **coroutine function**. Calling `steep("oolong", 3)` doesn't run it yet: it returns a *coroutine object*, a paused job.
- `await` runs a coroutine and waits for its result. You can only use it inside an `async def`.
- `asyncio.run(main())` starts the **event loop**, the scheduler that switches between waiting jobs, and runs `main()` to the end.

Inside a coroutine, `asyncio.get_running_loop().time()` reads the loop's clock in seconds. Subtract two readings to measure how long something took.

**Sandbox note:** the lesson sandbox fast-forwards `asyncio.sleep()`. A 3-second sleep finishes instantly, but the loop's clock still moves on 3 seconds, so your timings come out right. Real programs really wait.
=== task
A coffee roaster roasts one batch after another.

1. Write `async def roast(bean: str, seconds: int) -> str`. It prints `Roasting <bean>...`, awaits `asyncio.sleep(seconds)`, then returns `"<bean> roasted"`.
2. Write `async def main() -> None`. It saves `loop = asyncio.get_running_loop()` and `start = loop.time()`, then:
   - awaits `roast("Kenya", 2)` and prints the result
   - awaits `roast("Brazil", 3)` and prints the result
   - prints `Took 5.0 seconds`, using `loop.time() - start` formatted with `:.1f`
3. The main guard already calls `asyncio.run(main())`.

Expected output:

```
Roasting Kenya...
Kenya roasted
Roasting Brazil...
Brazil roasted
Took 5.0 seconds
```
=== hint
`result = await roast("Kenya", 2)` waits for the roast and hands you its return value.
=== starter
import asyncio


async def roast(bean: str, seconds: int) -> str:
    # Your code here
    return ""


async def main() -> None:
    # Your code here
    pass


if __name__ == "__main__":
    asyncio.run(main())
=== solution
import asyncio


async def roast(bean: str, seconds: int) -> str:
    print(f"Roasting {bean}...")
    await asyncio.sleep(seconds)
    return f"{bean} roasted"


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    print(await roast("Kenya", 2))
    print(await roast("Brazil", 3))
    print(f"Took {loop.time() - start:.1f} seconds")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | roast() is a coroutine function that returns the message | __import__("inspect").iscoroutinefunction(roast) and asyncio.run(roast("Sumatra", 4)) == "Sumatra roasted"
expr | main() is a coroutine function | __import__("inspect").iscoroutinefunction(main)
code | Awaits asyncio.sleep() | /await\s+asyncio\.sleep\s*\(/
nocode | Measures the time instead of typing it in | /5\.0/
output | Prints both roasts and the time | Roasting Kenya...\nKenya roasted\nRoasting Brazil...\nBrazil roasted\nTook 5.0 seconds
=== quiz
? What does this print?
```python
async def ring() -> str:
    return "ding"

result = ring()
print(type(result).__name__)
```
- `str`
- `ding`
+ `coroutine`
- `function`
> Calling an `async def` function doesn't run its body. It returns a coroutine object that only runs when it's awaited (Python also warns that it was never awaited).

? Where can you write `await` in a normal Python script?
+ Only inside an `async def` function
- Anywhere in the file
- Only on the line that calls `asyncio.run()`
> `await` pauses the current coroutine, so it only makes sense inside one. Outside, it's a `SyntaxError`.

? What does `asyncio.run(main())` do?
- Runs `main()` in a separate thread and returns straight away
+ Starts an event loop, runs `main()` until it finishes, and returns its result
- Schedules `main()` to run the next time the program is idle
> `asyncio.run()` is the bridge from normal code into async code. It blocks until `main()` is done, then closes the loop.
