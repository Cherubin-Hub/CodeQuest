---
title: Running Coroutines Together with gather()
kind: theory_practice
---
=== theory
Awaiting coroutines one after another adds their waits up: three 2-second jobs take 6 seconds. `asyncio.gather()` runs them **concurrently**. While one job waits, the next one gets going, so the total is about as long as the slowest job.

```python
import asyncio


async def check_oven(oven: str, seconds: int) -> str:
    await asyncio.sleep(seconds)
    print(f"{oven} checked")
    return f"{oven}: OK"


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    results = await asyncio.gather(
        check_oven("Stone oven", 3),
        check_oven("Pizza oven", 1),
    )
    print(results)
    print(f"{loop.time() - start:.1f} s")


asyncio.run(main())
```

```
Pizza oven checked
Stone oven checked
['Stone oven: OK', 'Pizza oven: OK']
3.0 s
```

Look closely: the **prints** appear in the order the jobs finish, but `gather()` **returns** a list in the order you passed the coroutines in. Got a whole list of coroutines? Unpack it with `*`: `await asyncio.gather(*jobs)`.

Concurrency isn't the same as parallelism. There's still one thread doing the work; it just never sits idle while another job could run.
=== task
A weather network polls its stations. `read_station()` is written for you: it waits `delay` seconds, prints `<name> replied` and returns `"<name> OK"`.

1. Write `async def poll_all(stations: dict[str, int]) -> list[str]`. It runs `read_station(name, delay)` for **every** station at the same time with `asyncio.gather()` and returns the list of results, in the dict's order.
2. In `main()`, call `poll_all(STATIONS)`, print each result on its own line, then print `All 3 stations in 3.0 s` using the measured time (`:.1f`) and the number of results.

Expected output:

```
Summit replied
Valley replied
Harbor replied
Harbor OK
Summit OK
Valley OK
All 3 stations in 3.0 s
```
=== hint
Build the coroutines with a comprehension, then unpack them: `asyncio.gather(*[read_station(n, d) for n, d in stations.items()])`. `gather()` gives back a list.
=== starter
import asyncio

STATIONS = {"Harbor": 3, "Summit": 1, "Valley": 2}


async def read_station(name: str, delay: int) -> str:
    await asyncio.sleep(delay)
    print(f"{name} replied")
    return f"{name} OK"


async def poll_all(stations: dict[str, int]) -> list[str]:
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

STATIONS = {"Harbor": 3, "Summit": 1, "Valley": 2}


async def read_station(name: str, delay: int) -> str:
    await asyncio.sleep(delay)
    print(f"{name} replied")
    return f"{name} OK"


async def poll_all(stations: dict[str, int]) -> list[str]:
    jobs = [read_station(name, delay) for name, delay in stations.items()]
    return await asyncio.gather(*jobs)


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    results = await poll_all(STATIONS)
    for result in results:
        print(result)
    print(f"All {len(results)} stations in {loop.time() - start:.1f} s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | poll_all() returns results in the dict's order | asyncio.run(poll_all({"Ridge": 2, "Bay": 1, "Fen": 3})) == ["Ridge OK", "Bay OK", "Fen OK"]
expr | poll_all() polls the stations at the same time | asyncio.run(asyncio.wait_for(poll_all({"Moor": 2, "Dune": 2, "Cove": 2}), timeout=2.5)) == ["Moor OK", "Dune OK", "Cove OK"]
code | Uses asyncio.gather() | /asyncio\.gather\s*\(/
output | Prints the replies, the results and the time | Summit replied\nValley replied\nHarbor replied\nHarbor OK\nSummit OK\nValley OK\nAll 3 stations in 3.0 s
=== quiz
? Three coroutines sleep for 2, 5 and 1 seconds. About how long does `await asyncio.gather(a, b, c)` take?
- 8 seconds
+ 5 seconds
- 1 second
- 2 seconds
> The waits overlap, so the total is roughly the slowest job: 5 seconds.

? What does this print?
```python
async def tag(label: str, seconds: int) -> str:
    await asyncio.sleep(seconds)
    return label

async def main() -> None:
    print(await asyncio.gather(tag("slow", 2), tag("fast", 1)))

asyncio.run(main())
```
+ `['slow', 'fast']`
- `['fast', 'slow']`
- `('slow', 'fast')`
> `"fast"` finishes first, but `gather()` returns results in the order the coroutines were passed in, as a list.

? What does "concurrent" mean for `asyncio.gather()`?
- Each coroutine runs on its own CPU core
+ One thread switches between the coroutines whenever one of them is waiting
- Each coroutine runs in a separate process
> asyncio runs everything on one thread. It gains time by filling the waiting gaps with other work.
