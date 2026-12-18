---
title: TypedDict and Protocol
kind: theory_practice
---
=== theory
`dict[str, int]` fits dicts whose values all share one type. Records like `{"name": "Fern", "price": 4.5}` mix types per key. A **TypedDict** describes that shape:

```python
from typing import TypedDict

class Plant(TypedDict):
    name: str
    price: float

fern: Plant = {"name": "Fern", "price": 4.5}
print(type(fern))
```

```
<class 'dict'>
```

At runtime it's still a plain dict. The class only tells type checkers which keys exist and what types they hold.

A **Protocol** describes an object by what it can *do*. Any class with matching methods fits, without inheriting from it. It's duck typing that a checker can verify:

```python
from typing import Protocol

class Waterable(Protocol):
    def water(self) -> str: ...

class Cactus:
    def water(self) -> str:
        return "A tiny sip"

def water_all(things: list[Waterable]) -> None:
    for thing in things:
        print(thing.water())
```

`Cactus` never mentions `Waterable`, yet it fits, because it has a `water()` method returning `str`. The `...` body just means "no code here".
=== task
Build two pieces for a museum app.

1. A TypedDict `Exhibit` with keys `title: str`, `room: int` and `visitors: int`.
2. `busiest(exhibits: list[Exhibit]) -> Exhibit` returns the exhibit with the most visitors.
3. A Protocol `Describable` with one method, `describe(self) -> str`.
4. Two classes that do **not** inherit from `Describable`:
   - `AudioGuide(language: str)`, where `describe()` returns `"Audio guide (<language>)"`
   - `FloorMap(floors: int)`, where `describe()` returns `"Map of <floors> floors"`
5. `show_all(items: list[Describable]) -> None` prints `describe()` for each item.

Then run the code at the bottom of the starter. Expected output:

```
Busiest: Star Charts (room 3, 410 visitors)
Audio guide (Spanish)
Map of 4 floors
```
=== hint
Use `max(exhibits, key=lambda e: e["visitors"])`. The protocol's method body is just `...`.
=== starter
from typing import TypedDict, Protocol

# Your code here: Exhibit, busiest(), Describable, AudioGuide, FloorMap, show_all()


# Uncomment these lines when your code is ready:
# exhibits: list[Exhibit] = [
#     {"title": "Fossil Hall", "room": 1, "visitors": 285},
#     {"title": "Star Charts", "room": 3, "visitors": 410},
#     {"title": "Clockworks", "room": 2, "visitors": 190},
# ]
# top = busiest(exhibits)
# print(f"Busiest: {top['title']} (room {top['room']}, {top['visitors']} visitors)")
# show_all([AudioGuide("Spanish"), FloorMap(4)])
=== solution
from typing import TypedDict, Protocol


class Exhibit(TypedDict):
    title: str
    room: int
    visitors: int


def busiest(exhibits: list[Exhibit]) -> Exhibit:
    return max(exhibits, key=lambda e: e["visitors"])


class Describable(Protocol):
    def describe(self) -> str: ...


class AudioGuide:
    def __init__(self, language: str) -> None:
        self.language = language

    def describe(self) -> str:
        return f"Audio guide ({self.language})"


class FloorMap:
    def __init__(self, floors: int) -> None:
        self.floors = floors

    def describe(self) -> str:
        return f"Map of {self.floors} floors"


def show_all(items: list[Describable]) -> None:
    for item in items:
        print(item.describe())


exhibits: list[Exhibit] = [
    {"title": "Fossil Hall", "room": 1, "visitors": 285},
    {"title": "Star Charts", "room": 3, "visitors": 410},
    {"title": "Clockworks", "room": 2, "visitors": 190},
]
top = busiest(exhibits)
print(f"Busiest: {top['title']} (room {top['room']}, {top['visitors']} visitors)")
show_all([AudioGuide("Spanish"), FloorMap(4)])
=== tests
expr | Exhibit is a TypedDict with three keys | __import__("typing").is_typeddict(Exhibit) and Exhibit.__required_keys__ == frozenset({"title", "room", "visitors"})
expr | busiest() picks the most visitors | busiest([{"title": "Moths", "room": 5, "visitors": 12}, {"title": "Gems", "room": 6, "visitors": 40}, {"title": "Maps", "room": 7, "visitors": 9}])["title"] == "Gems"
expr | Describable is a Protocol the classes fit without inheriting | __import__("typing").Protocol in Describable.__mro__ and Describable not in AudioGuide.__mro__ and Describable not in FloorMap.__mro__
expr | AudioGuide and FloorMap describe themselves | AudioGuide("Welsh").describe() == "Audio guide (Welsh)" and FloorMap(2).describe() == "Map of 2 floors"
output | Prints the busiest exhibit and both descriptions | Busiest: Star Charts (room 3, 410 visitors)\nAudio guide (Spanish)\nMap of 4 floors
=== quiz
? What does this print?
```python
from typing import TypedDict

class Seat(TypedDict):
    row: str
    number: int

s: Seat = {"row": "C", "number": 7}
print(type(s).__name__)
```
- `Seat`
+ `dict`
- `TypedDict`
> A TypedDict is only a description for type checkers. The value itself is an ordinary dict.

? A class `Kettle` has a `describe(self) -> str` method but doesn't inherit from the `Describable` protocol. Can you pass a `Kettle` where a `Describable` is expected?
+ Yes: protocols match on the methods an object has, not on its parent classes
- No: it must inherit from `Describable` first
- Only if `Kettle` is also a TypedDict
> That's structural typing. Having the right methods is enough.

? Why does a protocol method often have `...` as its body?
- `...` makes the method run faster
+ The protocol only describes the method; real classes supply the code
- `...` tells Python to inherit the method automatically
> `...` (Ellipsis) is a placeholder. The protocol lists what a matching class must have, and never runs that body.
