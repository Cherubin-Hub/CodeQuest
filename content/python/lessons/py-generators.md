---
title: Generator Functions
kind: theory_practice
---
=== theory
Writing an iterator class takes a lot of code. A **generator function** does the same job with `yield`:

```python
def stairs(top):
    step = 1
    while step <= top:
        yield step
        step += 1

climb = stairs(3)
print(next(climb))   # 1
print(list(climb))   # [2, 3]
```

Calling `stairs(3)` doesn't run the body. It returns a **generator**, an iterator. Each `next()` runs the code until the next `yield`, hands that value out, and **pauses** right there, keeping its local variables. When the function ends, the generator raises `StopIteration` for you.

Generators are **lazy**: they make one value at a time, only when asked. So a generator can even run forever, as long as you only take what you need:

```python
def lamp_colors():
    while True:
        yield "red"
        yield "blue"

lamp = lamp_colors()
print(next(lamp), next(lamp), next(lamp))   # red blue red
```

A `while True` loop is safe here because each `yield` pauses it.
=== task
A sourdough bakery and an aquarium both need generators.

1. `grow(grams, limit)` yields `grams`, then doubles it, again and again, as long as the amount is at most `limit`.
2. `feeding_rota(keepers)` yields the keepers' names in order, starting again from the first, **forever**.

Keep the given lines at the bottom. Expected output:

```
[50, 100, 200, 400]
Day 1: Mia
Day 2: Theo
Day 3: Ana
Day 4: Mia
Day 5: Theo
```
=== hint
`feeding_rota` is a `while True:` loop with a `for` loop inside that yields each name.
=== starter
def grow(grams, limit):
    # Your code here
    return []


def feeding_rota(keepers):
    # Your code here
    return iter(keepers)


print(list(grow(50, 500)))
rota = feeding_rota(["Mia", "Theo", "Ana"])
for day in range(1, 6):
    print(f"Day {day}: {next(rota, 'nobody')}")
=== solution
def grow(grams, limit):
    while grams <= limit:
        yield grams
        grams *= 2


def feeding_rota(keepers):
    while True:
        for name in keepers:
            yield name


print(list(grow(50, 500)))
rota = feeding_rota(["Mia", "Theo", "Ana"])
for day in range(1, 6):
    print(f"Day {day}: {next(rota, 'nobody')}")
=== tests
expr | grow() yields doubling amounts | list(grow(3, 30)) == [3, 6, 12, 24] and list(grow(10, 5)) == [] and list(grow(4, 4)) == [4]
expr | Both are generator functions | __import__("inspect").isgeneratorfunction(grow) and __import__("inspect").isgeneratorfunction(feeding_rota)
expr | feeding_rota() keeps cycling | (lambda r: [next(r) for _ in range(7)] == ["x", "y", "z", "x", "y", "z", "x"])(feeding_rota(["x", "y", "z"]))
code | Uses yield | /\byield\b/
output | Prints the growth and the rota | [50, 100, 200, 400]\nDay 1: Mia\nDay 2: Theo\nDay 3: Ana\nDay 4: Mia\nDay 5: Theo
=== quiz
? What happens when you call a generator function, like `stairs(3)`?
- The whole body runs and returns a list
+ Nothing in the body runs yet; you get a generator object
- It runs until the first `yield` and returns that value
> The body only starts when you ask for the first value with `next()` or a loop.

? What does this print?
```python
def ping():
    yield "a"
    yield "b"

g = ping()
print(next(g), list(g), list(g))
```
- `a ['a', 'b'] ['a', 'b']`
+ `a ['b'] []`
- `a ['b'] ['b']`
> The generator remembers where it paused. After `"a"`, only `"b"` is left, and then it's used up for good.

? Why is a `while True:` loop safe inside a generator?
- Python stops generators after 1,000 values
+ Each `yield` pauses the function until the next value is requested
- `while True` doesn't run inside generators
> The generator only works when asked, so it runs forever only if you keep asking for more.
