---
title: Named Tuples
kind: theory_practice
---
=== theory
A named tuple is a tuple whose items also have names. It's a light record: immutable, small, and it still works everywhere a tuple does. There are two ways to make one.

The class style, from `typing`, looks like a dataclass:

```python
from typing import NamedTuple

class Score(NamedTuple):
    player: str
    points: int
    bonus: int = 0

s = Score("Juno", 420)
print(s)                 # Score(player='Juno', points=420, bonus=0)
print(s.points, s[1])    # 420 420
name, pts, extra = s     # unpacks like any tuple
```

The quick style, from `collections`, takes a name and a list of field names:

```python
from collections import namedtuple

Coord = namedtuple("Coord", ["row", "col"])
print(Coord(3, 7))       # Coord(row=3, col=7)
```

You can't change a field (`s.points = 5` raises `AttributeError`). Instead, `s._replace(points=500)` gives you a **new** copy with that field changed.

Pick a named tuple for small, fixed records you mostly read. Pick a dataclass when you need methods that change state, or validation.
=== task
A weather network collects readings. Write:

1. A `typing.NamedTuple` class `Reading` with fields `station` (str), `temp` (float) and `wind` (int, default `0`).
2. `warmest(readings)`: return the reading with the highest `temp`.
3. `Spot`, made with `collections.namedtuple`, with fields `lat` and `lon`.

Keep the given lines at the bottom. Expected output:

```
Reading(station='Valley', temp=19.0, wind=0)
Harbor 16.2 12
14.5 30
Reading(station='Cliffside', temp=14.5, wind=5)
Spot(lat=48.2, lon=16.4)
```
=== hint
`max(readings, key=lambda r: r.temp)` finds the warmest. `Spot = namedtuple("Spot", ["lat", "lon"])`.
=== starter
from typing import NamedTuple
from collections import namedtuple

# Your code here: Reading, warmest() and Spot


readings = [
    Reading("Cliffside", 14.5, 30),
    Reading("Valley", 19.0),
    Reading("Harbor", 16.2, 12),
]
print(warmest(readings))
station, temp, wind = readings[2]
print(station, temp, wind)
print(readings[0].temp, readings[0][2])
print(readings[0]._replace(wind=5))
print(Spot(48.2, 16.4))
=== solution
from typing import NamedTuple
from collections import namedtuple


class Reading(NamedTuple):
    station: str
    temp: float
    wind: int = 0


def warmest(readings):
    return max(readings, key=lambda r: r.temp)


Spot = namedtuple("Spot", ["lat", "lon"])


readings = [
    Reading("Cliffside", 14.5, 30),
    Reading("Valley", 19.0),
    Reading("Harbor", 16.2, 12),
]
print(warmest(readings))
station, temp, wind = readings[2]
print(station, temp, wind)
print(readings[0].temp, readings[0][2])
print(readings[0]._replace(wind=5))
print(Spot(48.2, 16.4))
=== tests
expr | Reading has fields and a default wind | (lambda r: r.station == "Peak" and r.temp == 2.5 and r.wind == 0 and isinstance(r, tuple))(Reading("Peak", 2.5)) and Reading._fields == ("station", "temp", "wind")
expr | warmest() finds the highest temp | warmest([Reading("a", 3.0), Reading("b", 9.5), Reading("c", 1.0)]).station == "b"
expr | Spot has lat and lon | Spot._fields == ("lat", "lon") and Spot(1, 2).lon == 2 and isinstance(Spot(1, 2), tuple)
code | Uses typing.NamedTuple | /class\s+Reading\s*\(\s*(typing\.)?NamedTuple\s*\)/
code | Uses collections.namedtuple | /namedtuple\s*\(\s*["']Spot["']/
output | Prints the readings | Reading(station='Valley', temp=19.0, wind=0)\nHarbor 16.2 12\n14.5 30\nReading(station='Cliffside', temp=14.5, wind=5)\nSpot(lat=48.2, lon=16.4)
=== quiz
? What does this print?
```python
from typing import NamedTuple

class Pair(NamedTuple):
    left: str
    right: str

p = Pair("sock", "shoe")
print(p[1], p.left)
```
- `sock shoe`
+ `shoe sock`
- An `IndexError`
> Index `1` is the second field, `right`. Named tuples work by name and by position.

? How do you get a version of `p` with `left` changed?
- `p.left = "boot"`
+ `p._replace(left="boot")`
- `p.replace("boot")`
> Named tuples are immutable, so assigning raises an error. `_replace()` returns a new tuple instead.

? When is a dataclass a better choice than a named tuple?
- When the record has only two fields
- When you want to unpack it like a tuple
+ When you need to change fields after creation or validate them
> Named tuples are fixed records you mostly read. Dataclasses can be mutable and have `__post_init__` checks.
