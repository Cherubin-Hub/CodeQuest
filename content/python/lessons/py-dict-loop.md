---
title: Looping Over Dictionaries
kind: theory_practice
---
=== theory
A `for` loop over a dict walks through its **keys**, in the order they were added. Three methods let you choose what you get instead:

| Method | Gives you |
|--------|-----------|
| `d.keys()` | each key |
| `d.values()` | each value |
| `d.items()` | each `(key, value)` pair as a tuple |

`items()` is the one you'll use most, because you can unpack each pair straight into two loop variables:

```python
wind = {"Harbor": 22, "Hilltop": 35, "Valley": 9}
for station, speed in wind.items():
    print(f"{station}: {speed} km/h")
```

```
Harbor: 22 km/h
Hilltop: 35 km/h
Valley: 9 km/h
```

`values()` is handy with `sum()`, `max()` and `min()`, and `keys()` works with `join()`:

```python
print(sum(wind.values()))       # 66
print(", ".join(wind.keys()))   # Harbor, Hilltop, Valley
```

One rule: don't add or delete keys **while** looping over the same dict. Python stops with an error. Changing the values of existing keys is fine.
=== task
A weather station logged rainfall in millimetres per day.

1. Loop over `rainfall.items()` and print each day as `<day>: <mm> mm`.
2. Print `Total: 23 mm` using `sum()` on `rainfall.values()`.
3. Write `wettest_day(readings)` that loops over `readings.items()` and **returns** the day with the most rain. If two days tie, keep the first one.
4. Print `Wettest: ` followed by `wettest_day(rainfall)`.

Expected output:

```
Mon: 4 mm
Tue: 0 mm
Wed: 12 mm
Thu: 7 mm
Total: 23 mm
Wettest: Wed
```
=== hint
In `wettest_day`, keep `best_day` and `best_mm` variables. Start `best_mm` at `-1` and update both when `mm > best_mm`.
=== starter
rainfall = {"Mon": 4, "Tue": 0, "Wed": 12, "Thu": 7}


def wettest_day(readings):
    # Your code here
    pass


# Your code here

=== solution
rainfall = {"Mon": 4, "Tue": 0, "Wed": 12, "Thu": 7}


def wettest_day(readings):
    best_day = None
    best_mm = -1
    for day, mm in readings.items():
        if mm > best_mm:
            best_day = day
            best_mm = mm
    return best_day


for day, mm in rainfall.items():
    print(f"{day}: {mm} mm")

print(f"Total: {sum(rainfall.values())} mm")
print(f"Wettest: {wettest_day(rainfall)}")
=== tests
expr | wettest_day() finds the wettest day | wettest_day({"Sat": 3, "Sun": 18, "Mon": 5}) == "Sun"
expr | wettest_day() keeps the first of a tie | wettest_day({"Tue": 6, "Wed": 9, "Thu": 9}) == "Wed"
code | Loops with items() | /\.items\s*\(\s*\)/
code | Sums the values() | /sum\s*\(\s*rainfall\.values\s*\(\s*\)\s*\)/
output | Prints the rainfall log | Mon: 4 mm\nTue: 0 mm\nWed: 12 mm\nThu: 7 mm\nTotal: 23 mm\nWettest: Wed
=== quiz
? What does this print?
```python
pets = {"cat": 2, "dog": 1}
for x in pets:
    print(x)
```
+ `cat` then `dog`
- `2` then `1`
- `('cat', 2)` then `('dog', 1)`
> Looping over a dict directly gives you its keys.

? Which call gives you key and value together, ready to unpack in a `for` loop?
- `d.keys()`
- `d.values()`
+ `d.items()`
> `items()` yields `(key, value)` tuples, so `for k, v in d.items():` unpacks each one.

? What does this print?
```python
tickets = {"Mon": 30, "Tue": 45, "Wed": 25}
print(max(tickets.values()))
```
- `Wed`
+ `45`
- `Tue`
> `values()` gives just the numbers, and `max()` picks the largest one, `45`. To get the day, you'd need to loop over `items()`.
