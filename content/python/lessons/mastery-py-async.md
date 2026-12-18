---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to combine your async skills into a real-world fetcher! One new tool: an `asyncio.Semaphore(n)` lets at most `n` coroutines into a block at the same time. The others wait their turn at the door:

```python
limit = asyncio.Semaphore(2)

async def download(name: str) -> None:
    async with limit:            # at most 2 downloads at once
        await asyncio.sleep(1)
```

Polite programs use this so they don't flood a server with requests.
=== task
An arcade syncs high scores from its machines. The network can only handle **2 machines at a time**, and a machine that takes longer than the limit is skipped. `fetch_score()` is written for you: after `delay` seconds it returns the machine's score.

1. Write `async def fetch_with_limit(sem: asyncio.Semaphore, machine: str, delay: float, limit: float) -> str`. Inside `async with sem:`, await `fetch_score(machine, delay)` through `asyncio.wait_for(..., timeout=limit)`.
   - On success return `"<machine>: <score>"`.
   - On `TimeoutError` return `"<machine>: timed out"`.
2. Write `async def sync_all(machines: dict[str, float], max_parallel: int, limit: float) -> list[str]`. Create one `asyncio.Semaphore(max_parallel)`, run `fetch_with_limit()` for every machine concurrently with `asyncio.gather()`, and return the results in the dict's order.
3. In `main()`, call `sync_all(MACHINES, 2, 3)`, print each line, then print `Synced in 5.0s` using the measured time (`:.1f`).

Expected output:

```
Orbit: 5000
Pinball: 7000
Lasertag: timed out
Racer: 5000
Dragon: 6000
Synced in 5.0s
```

Why 5 seconds? Orbit and Pinball start first. When Orbit finishes at 1 s, Lasertag starts, and it's cut off at 4 s. Racer takes Pinball's place at 2 s, then Dragon runs from 3 s to 5 s.
=== hint
The timer only starts once a machine is inside the semaphore, so put the `wait_for()` inside the `async with sem:` block, and the `try` around it.
=== starter
import asyncio

MACHINES = {"Orbit": 1, "Pinball": 2, "Lasertag": 5, "Racer": 1, "Dragon": 2}


async def fetch_score(machine: str, delay: float) -> int:
    await asyncio.sleep(delay)
    return len(machine) * 1000


async def fetch_with_limit(sem: asyncio.Semaphore, machine: str, delay: float, limit: float) -> str:
    # Your code here
    return f"{machine}: timed out"


async def sync_all(machines: dict[str, float], max_parallel: int, limit: float) -> list[str]:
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

MACHINES = {"Orbit": 1, "Pinball": 2, "Lasertag": 5, "Racer": 1, "Dragon": 2}


async def fetch_score(machine: str, delay: float) -> int:
    await asyncio.sleep(delay)
    return len(machine) * 1000


async def fetch_with_limit(sem: asyncio.Semaphore, machine: str, delay: float, limit: float) -> str:
    async with sem:
        try:
            score = await asyncio.wait_for(fetch_score(machine, delay), timeout=limit)
        except TimeoutError:
            return f"{machine}: timed out"
    return f"{machine}: {score}"


async def sync_all(machines: dict[str, float], max_parallel: int, limit: float) -> list[str]:
    sem = asyncio.Semaphore(max_parallel)
    jobs = [fetch_with_limit(sem, machine, delay, limit) for machine, delay in machines.items()]
    return await asyncio.gather(*jobs)


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    for line in await sync_all(MACHINES, 2, 3):
        print(line)
    print(f"Synced in {loop.time() - start:.1f}s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | Returns scores and timeouts in order | asyncio.run(sync_all({"Yeti": 1, "Moonbase": 4, "Ufo": 2}, 3, 3)) == ["Yeti: 4000", "Moonbase: timed out", "Ufo: 3000"]
expr | Runs machines concurrently | asyncio.run(asyncio.wait_for(sync_all({"A": 2, "B": 2, "C": 2}, 3, 5), timeout=2.5)) == ["A: 1000", "B: 1000", "C: 1000"]
expr | The time limit starts inside the semaphore | asyncio.run(sync_all({"Rocket": 2, "Volcano": 2, "Ninja": 2}, 1, 3)) == ["Rocket: 6000", "Volcano: 7000", "Ninja: 5000"]
code | Uses asyncio.Semaphore | /asyncio\.Semaphore\s*\(/
code | Uses wait_for() for the time limit | /asyncio\.wait_for\s*\(/
output | Prints the sync report | Orbit: 5000\nPinball: 7000\nLasertag: timed out\nRacer: 5000\nDragon: 6000\nSynced in 5.0s
