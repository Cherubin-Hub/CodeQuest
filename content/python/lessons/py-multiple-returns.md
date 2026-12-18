---
title: Returning Several Values
kind: theory_practice
---
=== theory
A function can only return **one** thing, but that thing can be a tuple. Write the values after `return`, separated by commas, and Python packs them into a tuple for you:

```python
def wind_report(speeds):
    calmest = min(speeds)
    gustiest = max(speeds)
    return calmest, gustiest

result = wind_report([12, 30, 7, 18])
print(result)      # (7, 30)
```

The caller usually unpacks the tuple straight away, giving each value a clear name:

```python
calm, gust = wind_report([12, 30, 7, 18])
print(f"Calmest {calm} km/h, gustiest {gust} km/h")
```

Output:

```
Calmest 7 km/h, gustiest 30 km/h
```

The number of names on the left must match the number of values returned. This pattern is everywhere in Python: whenever one calculation naturally produces several answers, return them together instead of writing several almost identical functions.
=== task
Help a weather station summarise its data.

1. Write `day_summary(temps)` that returns three values: the lowest temperature, the highest, and the average rounded to 1 decimal place.
2. Write `to_hours_minutes(total_minutes)` that returns two values: the whole hours and the minutes left over. For example `to_hours_minutes(437)` returns `(7, 17)`.

The starter's calls should then print:

```
Low 12.5, high 19.0, average 15.8
Sunshine: 7h 17min
(3.0, 5.0, 4.0)
```
=== hint
Use `min()`, `max()`, `sum()` and `len()`, then `return low, high, avg`. For hours and minutes, try `//` and `%`.
=== starter
def day_summary(temps):
    # Your code here
    pass


def to_hours_minutes(total_minutes):
    # Your code here
    pass


temps = [14.5, 17.0, 12.5, 19.0, 16.0]
low, high, avg = day_summary(temps)
print(f"Low {low}, high {high}, average {avg}")

hours, minutes = to_hours_minutes(437)
print(f"Sunshine: {hours}h {minutes}min")

print(day_summary([3.0, 5.0]))
=== solution
def day_summary(temps):
    low = min(temps)
    high = max(temps)
    avg = round(sum(temps) / len(temps), 1)
    return low, high, avg


def to_hours_minutes(total_minutes):
    return total_minutes // 60, total_minutes % 60


temps = [14.5, 17.0, 12.5, 19.0, 16.0]
low, high, avg = day_summary(temps)
print(f"Low {low}, high {high}, average {avg}")

hours, minutes = to_hours_minutes(437)
print(f"Sunshine: {hours}h {minutes}min")

print(day_summary([3.0, 5.0]))
=== tests
expr | day_summary() returns low, high and average | day_summary([1.0, 2.0, 6.0]) == (1.0, 6.0, 3.0) and day_summary([2.0, 2.5, 2.5]) == (2.0, 2.5, 2.3)
expr | to_hours_minutes() splits any number of minutes | to_hours_minutes(125) == (2, 5) and to_hours_minutes(59) == (0, 59)
expr | The results are tuples | isinstance(day_summary([4.0]), tuple) and isinstance(to_hours_minutes(60), tuple)
code | Returns several values separated by commas | /return\s+[^\n]+,/
output | Prints the weather summary | Low 12.5, high 19.0, average 15.8\nSunshine: 7h 17min\n(3.0, 5.0, 4.0)
=== quiz
? What does this print?
```python
def pair():
    return "kayak", 2

print(pair())
```
- `kayak 2`
+ `('kayak', 2)`
- `['kayak', 2]`
> Comma-separated return values are packed into a single tuple.

? What happens here?
```python
def trio():
    return 1, 2, 3

a, b = trio()
```
- `a` is `1` and `b` is `2`; the `3` is dropped
+ It raises a `ValueError`
- `b` is `(2, 3)`
> Unpacking needs exactly as many names as there are values.

? What does `return low, high` actually return?
- Two separate values, one after the other
+ One tuple holding both values
- Only `low`; `high` is ignored
> A function always returns one object. Here that object is the tuple `(low, high)`.
