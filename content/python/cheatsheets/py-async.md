## Coroutines
```python
import asyncio

async def steep(tea: str, seconds: int) -> str:   # coroutine function
    await asyncio.sleep(seconds)                    # pause; other jobs can run
    return f"{tea} is ready"

async def main() -> None:
    print(await steep("oolong", 3))

if __name__ == "__main__":
    asyncio.run(main())      # start the event loop and run main()
```

Calling `steep(...)` without `await` only creates a coroutine object. `await` works only inside `async def`.

## Measuring time
```python
loop = asyncio.get_running_loop()
start = loop.time()
...
print(f"{loop.time() - start:.1f} s")
```

## Running jobs concurrently
```python
results = await asyncio.gather(job_a(), job_b())   # list, in argument order
results = await asyncio.gather(*jobs)              # unpack a list of coroutines
```

Total time is about the slowest job, not the sum.

## Tasks
```python
task = asyncio.create_task(charge("Scooter 7", 4))   # starts at the next await
await asyncio.sleep(1)                               # other work meanwhile
result = await task                                  # its return value
task.done()                                          # finished yet?
task.cancel()                                        # stop it
```

Keep a reference to every task you create.

## Timeouts
```python
try:
    menu = await asyncio.wait_for(fetch_menu(), timeout=2)   # one awaitable
except TimeoutError:
    menu = "unavailable"

try:
    async with asyncio.timeout(3):                           # a whole block
        await step_one()
        await step_two()
except TimeoutError:
    print("too slow")
```

## Queues
```python
queue: asyncio.Queue[str] = asyncio.Queue()   # maxsize=10 makes put() wait when full
await queue.put("Kenya")                      # producer
item = await queue.get()                      # consumer: waits for an item
queue.task_done()                             # once per get()
await queue.join()                            # until every item is done
```

## Errors in concurrent code

| Tool | When a job fails |
|---|---|
| `gather(...)` | first exception is raised; others keep running |
| `gather(..., return_exceptions=True)` | exception object goes into the results list |
| `TaskGroup` | others are cancelled; raises `ExceptionGroup` |

```python
try:
    async with asyncio.TaskGroup() as group:
        a = group.create_task(load("Main"))
        b = group.create_task(load("Beach"))
    print(a.result(), b.result())
except ExceptionGroup as errors:
    print(errors.exceptions[0])
```

## Limiting concurrency
```python
sem = asyncio.Semaphore(2)

async def fetch(name: str) -> None:
    async with sem:            # at most 2 inside at once
        await asyncio.sleep(1)
```

## In the lesson sandbox
`asyncio.sleep()` is fast-forwarded: it finishes instantly while `loop.time()` still advances. Real programs really wait.
