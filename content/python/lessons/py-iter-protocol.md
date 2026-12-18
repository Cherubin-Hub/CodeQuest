---
title: Iterators and next()
kind: theory_practice
---
=== theory
How does a `for` loop actually walk through a list? In two steps:

1. `iter(items)` asks the list for an **iterator**: an object that remembers where it is.
2. `next(iterator)` hands out the next item each time. When nothing is left, it raises `StopIteration`, and the loop ends quietly.

You can drive this by hand:

```python
snacks = ["nuts", "figs"]
bag = iter(snacks)
print(next(bag))           # nuts
print(next(bag))           # figs
print(next(bag, "empty"))  # empty: the default instead of StopIteration
```

An iterator is one-shot: once used up, it stays empty. The list itself can be looped again and again, because every `for` loop asks it for a fresh iterator.

To make your own iterator, write a class with two methods:

- `__iter__` returns `self`.
- `__next__` returns the next value, or does `raise StopIteration` when finished.

```python
class Ticker:
    def __init__(self, stop):
        self.n = 0
        self.stop = stop

    def __iter__(self):
        return self

    def __next__(self):
        if self.n >= self.stop:
            raise StopIteration
        self.n += 1
        return self.n
```
=== task
A sports club runs time trials.

1. Make `turns = iter(queue)`. Print `next(turns)` twice, then print `next(turns, "nobody")` twice.
2. Write an iterator class `Laps`. `Laps(total)` produces the strings `"Lap 1/<total>"`, `"Lap 2/<total>"` and so on up to `"Lap <total>/<total>"`, then stops. `__iter__` returns `self`, and `__next__` raises `StopIteration` when all laps are done.

Keep the given loop and `print` at the bottom. Expected output:

```
Ava
Ben
Cleo
nobody
Lap 1/3
Lap 2/3
Lap 3/3
['Lap 1/2', 'Lap 2/2']
```
=== hint
In `__init__`, store `total` and a counter `done = 0`. In `__next__`, stop when `done == total`, otherwise add 1 and return the lap string.
=== starter
queue = ["Ava", "Ben", "Cleo"]

# Part 1: turns = iter(queue), then next() four times


# Part 2: the Laps iterator class
class Laps:
    pass


for lap in Laps(3):
    print(lap)
print(list(Laps(2)))
=== solution
queue = ["Ava", "Ben", "Cleo"]

turns = iter(queue)
print(next(turns))
print(next(turns))
print(next(turns, "nobody"))
print(next(turns, "nobody"))


class Laps:
    def __init__(self, total):
        self.total = total
        self.done = 0

    def __iter__(self):
        return self

    def __next__(self):
        if self.done >= self.total:
            raise StopIteration
        self.done += 1
        return f"Lap {self.done}/{self.total}"


for lap in Laps(3):
    print(lap)
print(list(Laps(2)))
=== tests
expr | Laps works in a loop | list(Laps(2)) == ["Lap 1/2", "Lap 2/2"] and list(Laps(4))[-1] == "Lap 4/4" and list(Laps(0)) == []
expr | Laps is its own iterator | (lambda it: iter(it) is it and next(it) == "Lap 1/5" and next(it) == "Lap 2/5")(Laps(5))
expr | Laps raises StopIteration when done | (lambda it: (next(it), next(it, "done") == "done")[-1])(Laps(1))
code | Uses iter() and next() with a default | /iter\s*\(\s*queue\s*\)[\s\S]*next\s*\(\s*turns\s*,/
output | Prints the queue and the laps | Ava\nBen\nCleo\nnobody\nLap 1/3\nLap 2/3\nLap 3/3\n['Lap 1/2', 'Lap 2/2']
=== quiz
? What does this print?
```python
it = iter([10, 20])
next(it)
print(next(it), next(it, 0))
```
- `10 20`
+ `20 0`
- A `StopIteration` error
> The first `next()` takes 10. Then 20 is printed, and the iterator is empty, so the default `0` is used.

? What does a `for` loop do when the iterator raises `StopIteration`?
- It crashes with an error
+ It ends the loop quietly
- It starts again from the first item
> `StopIteration` is how an iterator says "I'm done". The `for` loop catches it for you.

? What should `__iter__` return in an iterator class like `Laps`?
- A list of all the laps
+ `self`
- `None`
> An iterator is its own iterator: `__iter__` returns `self`, and `__next__` does the work.
