---
title: Producers and Consumers with Queue
kind: theory_practice
---
=== theory
When jobs keep arriving, a fixed team of **workers** sharing an `asyncio.Queue` is often the neatest design. **Producers** put items in; **consumers** (the workers) take them out, one at a time, as soon as they're free.

```python
async def roaster(name: str, queue: asyncio.Queue[str]) -> None:
    while True:
        batch = await queue.get()       # waits until an item is there
        await asyncio.sleep(len(batch))
        print(f"{name} roasted {batch}")
        queue.task_done()               # this item is finished


async def main() -> None:
    queue: asyncio.Queue[str] = asyncio.Queue()
    workers = [asyncio.create_task(roaster(f"R{n}", queue)) for n in (1, 2)]
    for batch in ["Kenya", "Peru", "Java"]:
        await queue.put(batch)          # the producer side
    await queue.join()                  # wait until every item is task_done()
    for worker in workers:
        worker.cancel()                 # workers loop forever, so stop them
```

```
R2 roasted Peru
R1 roasted Kenya
R2 roasted Java
```

R1 takes Kenya (5 s) and R2 takes Peru (4 s). R2 is free first, so it also gets Java.

- `put()` adds an item and `get()` removes the oldest one (first in, first out).
- Every `get()` needs a matching `task_done()`, or `join()` waits forever.
- `asyncio.Queue(maxsize=10)` makes `put()` wait while the queue is full, so a fast producer can't run far ahead of slow workers.
=== task
A farmers' market stall packs online orders. Each order is a tuple `(item, seconds_to_pack)`.

1. Write `async def packer(name: str, queue: asyncio.Queue[tuple[str, int]], packed: list[str]) -> None`. Forever: get an order from the queue, sleep for its seconds, append the item to `packed`, print `<name> packed <item>`, and call `queue.task_done()`.
2. Write `async def pack_orders(orders: list[tuple[str, int]], workers: int) -> list[str]`:
   - create a queue and an empty `packed` list
   - start `workers` packer tasks named `Packer 1`, `Packer 2` and so on, in that order
   - put every order into the queue with `await queue.put(...)`
   - wait with `await queue.join()`, cancel the packer tasks, and return `packed`
3. In `main()`, call `pack_orders(ORDERS, 2)`, then print `Packing order: ` with the packed items joined by `", "`, and `Done in 4.0s` with the measured time (`:.1f`).

Expected output:

```
Packer 2 packed honey
Packer 1 packed apples
Packer 1 packed eggs
Packer 2 packed kale
Packing order: honey, apples, eggs, kale
Done in 4.0s
```
=== hint
`range(1, workers + 1)` numbers the packers. Each packer's loop is `while True:` and starts with `item, seconds = await queue.get()`.
=== starter
import asyncio

ORDERS = [("apples", 2), ("honey", 1), ("kale", 3), ("eggs", 1)]


async def packer(name: str, queue: asyncio.Queue[tuple[str, int]], packed: list[str]) -> None:
    # Your code here
    pass


async def pack_orders(orders: list[tuple[str, int]], workers: int) -> list[str]:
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

ORDERS = [("apples", 2), ("honey", 1), ("kale", 3), ("eggs", 1)]


async def packer(name: str, queue: asyncio.Queue[tuple[str, int]], packed: list[str]) -> None:
    while True:
        item, seconds = await queue.get()
        await asyncio.sleep(seconds)
        packed.append(item)
        print(f"{name} packed {item}")
        queue.task_done()


async def pack_orders(orders: list[tuple[str, int]], workers: int) -> list[str]:
    queue: asyncio.Queue[tuple[str, int]] = asyncio.Queue()
    packed: list[str] = []
    tasks = [
        asyncio.create_task(packer(f"Packer {n}", queue, packed))
        for n in range(1, workers + 1)
    ]
    for order in orders:
        await queue.put(order)
    await queue.join()
    for task in tasks:
        task.cancel()
    return packed


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    packed = await pack_orders(ORDERS, 2)
    print(f"Packing order: {', '.join(packed)}")
    print(f"Done in {loop.time() - start:.1f}s")


if __name__ == "__main__":
    asyncio.run(main())
=== tests
expr | Two packers share the orders | asyncio.run(pack_orders([("jam", 3), ("figs", 1), ("leeks", 1)], 2)) == ["figs", "leeks", "jam"]
expr | One packer works through the queue in order | asyncio.run(pack_orders([("jam", 3), ("figs", 1)], 1)) == ["jam", "figs"]
expr | Three packers work at the same time | sorted(asyncio.run(asyncio.wait_for(pack_orders([("a", 2), ("b", 2), ("c", 2)], 3), timeout=2.5))) == ["a", "b", "c"]
code | Uses an asyncio.Queue with task_done() and join() | /asyncio\.Queue\b[\s\S]*task_done\s*\(\)[\s\S]*\.join\s*\(\)/
output | Prints the packing log | Packer 2 packed honey\nPacker 1 packed apples\nPacker 1 packed eggs\nPacker 2 packed kale\nPacking order: honey, apples, eggs, kale\nDone in 4.0s
=== quiz
? A queue holds `"Kenya"`, then `"Peru"`, then `"Java"` (put in that order). What does the first `await queue.get()` return?
+ `"Kenya"`
- `"Java"`
- A random item
> `asyncio.Queue` is first in, first out: items come out in the order they went in.

? Your workers call `queue.get()` but never `queue.task_done()`. What happens at `await queue.join()`?
- It returns once the queue is empty
+ It waits forever, because the queue never hears that the items are finished
- It raises `ValueError`
> `join()` waits until every item that was put in has been marked with `task_done()`. An empty queue isn't enough.

? Why does `main()` cancel the worker tasks after `await queue.join()`?
- To free the queue's items
+ The workers loop forever with `while True`, so they never finish on their own
- Cancelling makes `join()` return faster
> Once all the work is done, the workers are just waiting on `get()`. Cancelling them shuts them down cleanly.
