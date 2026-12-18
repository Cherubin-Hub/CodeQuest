---
title: Data Classes
kind: theory_practice
---
=== theory
Many classes mostly hold data, and writing `__init__`, `__repr__` and `__eq__` for each one gets repetitive. The `@dataclass` decorator from the `dataclasses` module writes them for you. You list the fields as `name: type` lines in the class body:

```python
from dataclasses import dataclass

@dataclass
class Sticker:
    design: str
    size_cm: float
    stock: int = 0
```

The `: str` part declares a field. The type is a label for readers and tools; Python doesn't check it (more on type hints in the Expert level).

From those three lines you get:

```python
s = Sticker("Moon Cat", 5.5)
print(s)                              # Sticker(design='Moon Cat', size_cm=5.5, stock=0)
print(s == Sticker("Moon Cat", 5.5))  # True
```

- `__init__` takes the fields in order; `stock` is optional because it has a default.
- `__repr__` shows every field.
- `__eq__` compares all fields.

Fields with defaults must come **after** fields without them. You can still add your own methods, like in any class.
=== task
A museum keeps a record for each exhibit. Write a dataclass `Exhibit` with:

1. Fields `title` (str), `room` (int) and `visitors` (int, default `0`).
2. A method `welcome(self, count)` that adds `count` to `visitors`.

Don't write `__init__` yourself: let `@dataclass` do it. Keep the given lines at the bottom. Expected output:

```
Exhibit(title='Starry Harbor', room=4, visitors=35)
Exhibit(title='Fossil Hall', room=2, visitors=120)
True
```
=== hint
Put `@dataclass` on the line above `class Exhibit:`, then list `title: str`, `room: int` and `visitors: int = 0`.
=== starter
from dataclasses import dataclass

# Your code here: the Exhibit dataclass


harbor = Exhibit("Starry Harbor", 4)
fossils = Exhibit("Fossil Hall", 2, 120)
harbor.welcome(35)
print(harbor)
print(fossils)
print(harbor == Exhibit("Starry Harbor", 4, 35))
=== solution
from dataclasses import dataclass


@dataclass
class Exhibit:
    title: str
    room: int
    visitors: int = 0

    def welcome(self, count):
        self.visitors += count


harbor = Exhibit("Starry Harbor", 4)
fossils = Exhibit("Fossil Hall", 2, 120)
harbor.welcome(35)
print(harbor)
print(fossils)
print(harbor == Exhibit("Starry Harbor", 4, 35))
=== tests
expr | visitors defaults to 0 | (lambda e: e.title == "Kites" and e.room == 9 and e.visitors == 0)(Exhibit("Kites", 9))
expr | Has the generated repr and == | repr(Exhibit("Kites", 9, 3)) == "Exhibit(title='Kites', room=9, visitors=3)" and Exhibit("Kites", 9) == Exhibit("Kites", 9) and Exhibit("Kites", 9) != Exhibit("Kites", 8)
expr | welcome() adds visitors | (lambda e: (e.welcome(5), e.welcome(2), e.visitors == 7)[-1])(Exhibit("Kites", 9))
code | Uses @dataclass | /@\s*(dataclasses\.)?dataclass\b/
nocode | No hand-written __init__ | /def\s+__init__/
output | Prints the exhibits | Exhibit(title='Starry Harbor', room=4, visitors=35)\nExhibit(title='Fossil Hall', room=2, visitors=120)\nTrue
=== quiz
? Which method does `@dataclass` NOT write for you by default?
- `__init__`
- `__repr__`
- `__eq__`
+ `__lt__`
> By default you get `__init__`, `__repr__` and `__eq__`. Ordering is opt-in, as you'll see next lesson.

? What does this print?
```python
from dataclasses import dataclass

@dataclass
class Bead:
    color: str
    count: int = 1

print(Bead("teal"))
```
- `Bead(teal, 1)`
+ `Bead(color='teal', count=1)`
- `<__main__.Bead object at 0x...>`
> The generated `__repr__` shows each field name with its value's repr, so strings keep their quotes.

? Why does this class fail to define?
```python
@dataclass
class Tent:
    beds: int = 2
    name: str
```
- `beds` can't have a default
+ A field without a default can't come after a field with one
- `name` must be the first field
> The generated `__init__` would have a required parameter after an optional one, which isn't allowed.
