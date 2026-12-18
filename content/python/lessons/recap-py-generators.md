---
title: Recap: Iterators & Generators
kind: mastery
---
=== theory
Quick recap:

- `iter()` gives an iterator and `next()` pulls one value; `StopIteration` means it's empty.
- A function with `yield` is a generator: lazy, pausable and one-shot.
- Generator expressions `(x for x in items)` feed straight into `sum`, `max` and `any`.
- `itertools` adds `count`, `islice`, `chain`, `groupby` and `combinations`.

Small generators chain into a **pipeline**: each stage pulls values from the one before, one at a time, so no big lists are built.
=== task
A space station logs deck temperatures as text. Build a lazy pipeline of three **generator functions**:

1. `parse(lines)`: for each line, skip it if it's blank. Otherwise split it on `","` into time, deck and temperature. Skip the line if the temperature isn't a number (`float()` raises `ValueError`). Yield a tuple `(time, deck, temp)` with `temp` as a float.
2. `for_deck(readings, deck)`: yield only the readings for that deck.
3. `above(readings, limit)`: yield only the readings whose temperature is greater than `limit`.

Keep the given lines at the bottom. Expected output:

```
[21.5, 22.1, 23.4]
20.6
('07:00', 'deck-a', 21.5)
2
```
=== hint
In `parse`, wrap `float(parts[2])` in `try`/`except ValueError: continue`, then `yield`.
=== starter
log = [
    "07:00,deck-a,21.5",
    "07:00,deck-b,bad",
    "08:00,deck-a,22.1",
    "",
    "08:00,deck-b,19.8",
    "09:00,deck-a,23.4",
    "09:00,deck-b,20.6",
]


def parse(lines):
    # Your code here
    pass


def for_deck(readings, deck):
    # Your code here
    pass


def above(readings, limit):
    # Your code here
    pass


a_temps = [temp for _, _, temp in for_deck(parse(log), "deck-a")]
print(a_temps)
print(max(temp for _, _, temp in for_deck(parse(log), "deck-b")))
hot = above(parse(log), 21.0)
print(next(hot))
print(len(list(hot)))
=== solution
log = [
    "07:00,deck-a,21.5",
    "07:00,deck-b,bad",
    "08:00,deck-a,22.1",
    "",
    "08:00,deck-b,19.8",
    "09:00,deck-a,23.4",
    "09:00,deck-b,20.6",
]


def parse(lines):
    for line in lines:
        if not line.strip():
            continue
        time, deck, raw = line.split(",")
        try:
            temp = float(raw)
        except ValueError:
            continue
        yield (time, deck, temp)


def for_deck(readings, deck):
    for reading in readings:
        if reading[1] == deck:
            yield reading


def above(readings, limit):
    for reading in readings:
        if reading[2] > limit:
            yield reading


a_temps = [temp for _, _, temp in for_deck(parse(log), "deck-a")]
print(a_temps)
print(max(temp for _, _, temp in for_deck(parse(log), "deck-b")))
hot = above(parse(log), 21.0)
print(next(hot))
print(len(list(hot)))
=== tests
expr | All three are generator functions | all(__import__("inspect").isgeneratorfunction(f) for f in (parse, for_deck, above))
expr | parse() skips blank and bad lines | list(parse(["", "10:00,lab,5", "11:00,lab,warm", "12:00,dock,7.5"])) == [("10:00", "lab", 5.0), ("12:00", "dock", 7.5)]
expr | for_deck() keeps one deck | list(for_deck(iter([("1", "x", 1.0), ("2", "y", 2.0), ("3", "y", 4.0)]), "y")) == [("2", "y", 2.0), ("3", "y", 4.0)]
expr | above() keeps readings over the limit | list(above(iter([("1", "x", 1.0), ("2", "x", 3.0), ("3", "x", 2.0)]), 2.0)) == [("2", "x", 3.0)]
output | Prints the deck report | [21.5, 22.1, 23.4]\n20.6\n('07:00', 'deck-a', 21.5)\n2
