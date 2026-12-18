---
title: Hints for Collections
kind: theory_practice
---
=== theory
A hint like `list` says "some list", but a list of *what*? Put the item type in square brackets:

| Hint | Means |
|---|---|
| `list[int]` | a list of ints |
| `set[str]` | a set of strings |
| `dict[str, float]` | keys are strings, values are floats |
| `tuple[str, int]` | exactly two items: a string, then an int |
| `tuple[int, ...]` | any number of ints |
| `str \| None` | a string, or `None` |

Hints nest, just like the data does:

```python
rainfall: dict[str, list[float]] = {
    "Mon": [1.5, 0.0],
    "Tue": [3.25],
}

def wettest(days: dict[str, list[float]]) -> tuple[str, float]:
    best = max(days, key=lambda d: sum(days[d]))
    return best, sum(days[best])
```

The `X | None` form is perfect for "maybe" results, such as a search that can come back empty:

```python
def find_day(days: dict[str, list[float]], name: str) -> list[float] | None:
    return days.get(name)
```

No imports are needed: `list`, `dict`, `tuple` and `set` all accept brackets.
=== task
Finish the weather station tools, with these exact hints:

1. `average(temps: list[float]) -> float | None`: return `None` for an empty list, otherwise the mean rounded to 1 decimal place.
2. `summary(data: dict[str, list[float]]) -> dict[str, float | None]`: a new dict mapping each station to its `average()`.
3. `spread(temps: list[float]) -> tuple[float, float]`: return `(lowest, highest)`.

Then print each station from `summary(readings)` as `"<station>: <average>"`, or `"<station>: no data"` when the average is `None`. Last, print `"Hilltop range: "` followed by `spread(readings["Hilltop"])`.

```
Hilltop: 13.3
Harbor: 15.5
Valley: no data
Hilltop range: (12.5, 14.0)
```
=== hint
Check `if not temps:` first. A dict comprehension builds `summary()` in one line, and `(min(temps), max(temps))` makes the tuple.
=== starter
readings: dict[str, list[float]] = {
    "Hilltop": [12.5, 14.0, 13.5],
    "Harbor": [16.0, 15.0],
    "Valley": [],
}


def average(temps):
    pass


def summary(data):
    pass


def spread(temps):
    pass


# Your code here: print each station, then Hilltop's range
=== solution
readings: dict[str, list[float]] = {
    "Hilltop": [12.5, 14.0, 13.5],
    "Harbor": [16.0, 15.0],
    "Valley": [],
}


def average(temps: list[float]) -> float | None:
    if not temps:
        return None
    return round(sum(temps) / len(temps), 1)


def summary(data: dict[str, list[float]]) -> dict[str, float | None]:
    return {station: average(temps) for station, temps in data.items()}


def spread(temps: list[float]) -> tuple[float, float]:
    return min(temps), max(temps)


for station, avg in summary(readings).items():
    print(f"{station}: {avg if avg is not None else 'no data'}")
print("Hilltop range:", spread(readings["Hilltop"]))
=== tests
expr | average() and spread() have the right hints | average.__annotations__ == {"temps": list[float], "return": float | None} and spread.__annotations__ == {"temps": list[float], "return": tuple[float, float]}
expr | summary() has the right hints | summary.__annotations__ == {"data": dict[str, list[float]], "return": dict[str, float | None]}
expr | average() handles empty and normal lists | average([]) is None and average([1.0, 2.0, 4.0]) == 2.3
expr | summary() and spread() work on new data | summary({"Dock": [2.0, 4.0], "Pier": []}) == {"Dock": 3.0, "Pier": None} and spread([3.5, -1.0, 2.0]) == (-1.0, 3.5)
output | Prints the report | Hilltop: 13.3\nHarbor: 15.5\nValley: no data\nHilltop range: (12.5, 14.0)
=== quiz
? Which hint fits a tuple of scores of any length, like `(3, 7, 9, 12)`?
- `tuple[int]`
+ `tuple[int, ...]`
- `tuple[int, int]`
- `list[int]`
> `tuple[int]` means a tuple with exactly one int. The `...` says "any number of ints".

? Which hint describes `{"Mon": [3, 4], "Tue": [5]}`?
- `dict[str, int]`
- `list[dict[str, int]]`
+ `dict[str, list[int]]`
- `dict[list[int], str]`
> The keys are strings and each value is a list of ints, so the value type is `list[int]`.

? What does `-> Plant | None` tell you about a function?
- It returns a Plant and also `None`, as a pair
+ It returns either a Plant or `None`, so callers should check for `None`
- It returns a Plant, and Python raises an error if it returns `None`
> The `|` means "or". Hints aren't enforced, but this one warns every caller that the result might be `None`.
