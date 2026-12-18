---
title: Data Class Options
kind: theory_practice
---
=== theory
`@dataclass` takes options, and the `field()` helper tunes single fields:

```python
from dataclasses import dataclass, field

@dataclass(order=True)
class Crate:
    weight: int
    label: str
    notes: list = field(default_factory=list)

    def __post_init__(self):
        if self.weight <= 0:
            raise ValueError("weight must be positive")
```

| Feature | What it does |
|---|---|
| `field(default_factory=list)` | Each object gets its **own** new list. A plain `= []` default is refused with a `ValueError`, because every object would share one list. |
| `order=True` | Adds `<`, `<=`, `>`, `>=`, comparing the fields in order like a tuple: `weight` first, then `label`. |
| `frozen=True` | Fields can't be changed after creation (`FrozenInstanceError`, a kind of `AttributeError`). Frozen objects are hashable, so they work in sets. |
| `__post_init__` | Runs right after the generated `__init__`. Perfect for validation. |

```python
@dataclass(frozen=True)
class Pin:
    x: int
    y: int

print(len({Pin(1, 2), Pin(1, 2)}))  # 1
```
=== task
A board game café takes bookings. Write two dataclasses:

1. `Table`, **frozen**, with fields `number` (int) and `seats` (int).
2. `Booking`, with `order=True`, and fields `time` (str), `group` (str), `guests` (int) and `games` (a list that defaults to a new empty list for each booking).
3. In `Booking.__post_init__`, raise `ValueError("guests must be at least 1")` when `guests` is less than 1.

Keep the given lines at the bottom. Expected output:

```
17:30 Meeple Pals ['Lantern Isles']
19:00 Card Sharks []
19:00 Dice Club []
Table is frozen
2
guests must be at least 1
```
=== hint
`games: list = field(default_factory=list)`. Bookings sort by `time` first and `group` second because that's the field order.
=== starter
from dataclasses import dataclass, field

# Your code here: Table and Booking


bookings = [
    Booking("19:00", "Dice Club", 4),
    Booking("17:30", "Meeple Pals", 2),
    Booking("19:00", "Card Sharks", 3),
]
bookings[1].games.append("Lantern Isles")
for b in sorted(bookings):
    print(b.time, b.group, b.games)

table = Table(7, 4)
try:
    table.seats = 6
except AttributeError:
    print("Table is frozen")
print(len({Table(7, 4), Table(7, 4), Table(2, 6)}))

try:
    Booking("20:00", "Ghost Group", 0)
except ValueError as e:
    print(e)
=== solution
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Table:
    number: int
    seats: int


@dataclass(order=True)
class Booking:
    time: str
    group: str
    guests: int
    games: list = field(default_factory=list)

    def __post_init__(self):
        if self.guests < 1:
            raise ValueError("guests must be at least 1")


bookings = [
    Booking("19:00", "Dice Club", 4),
    Booking("17:30", "Meeple Pals", 2),
    Booking("19:00", "Card Sharks", 3),
]
bookings[1].games.append("Lantern Isles")
for b in sorted(bookings):
    print(b.time, b.group, b.games)

table = Table(7, 4)
try:
    table.seats = 6
except AttributeError:
    print("Table is frozen")
print(len({Table(7, 4), Table(7, 4), Table(2, 6)}))

try:
    Booking("20:00", "Ghost Group", 0)
except ValueError as e:
    print(e)
=== tests
expr | Each Booking gets its own games list | (lambda a, b: (a.games.append("x"), a.games == ["x"] and b.games == [])[-1])(Booking("1", "a", 1), Booking("2", "b", 1))
expr | Bookings sort by time, then group | [b.group for b in sorted([Booking("19:00", "Zed", 2), Booking("18:00", "Moe", 2), Booking("19:00", "Amy", 2)])] == ["Moe", "Amy", "Zed"]
expr | Table is frozen and hashable | Table.__dataclass_params__.frozen and len({Table(1, 2), Table(1, 2), Table(3, 2)}) == 2
expr | __post_init__ rejects fewer than 1 guest | __import__("unittest").TestCase().assertRaises(ValueError, Booking, "1", "a", 0) is None and Booking("1", "a", 1).guests == 1
code | Uses default_factory | /default_factory\s*=\s*list/
output | Prints the bookings and checks | 17:30 Meeple Pals ['Lantern Isles']\n19:00 Card Sharks []\n19:00 Dice Club []\nTable is frozen\n2\nguests must be at least 1
=== quiz
? Why is `tags: list = []` refused in a dataclass?
- Lists can't be dataclass fields
+ Every object would share the same list, so Python makes you use `field(default_factory=list)`
- Empty lists are not valid default values anywhere in Python
> `default_factory` calls `list()` once per object, so each one gets its own fresh list.

? What does this print?
```python
from dataclasses import dataclass

@dataclass(order=True)
class Medal:
    rank: int
    name: str

print(Medal(2, "Ana") < Medal(2, "Zoe"))
```
- `False`
+ `True`
- A `TypeError`
> `order=True` compares the fields like a tuple. Ranks tie at 2, so `"Ana" < "Zoe"` decides.

? When does `__post_init__` run?
- Before the fields are set
+ Right after the generated `__init__` has set the fields
- Only when you call it yourself
> The generated `__init__` stores every field, then calls `__post_init__`, so you can check the values there.
