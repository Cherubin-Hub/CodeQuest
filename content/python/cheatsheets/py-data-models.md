## Data classes
```python
from dataclasses import dataclass

@dataclass
class Plant:
    name: str
    price: float
    stock: int = 0          # defaults go last

fern = Plant("Fern", 12.5)
print(fern)                 # Plant(name='Fern', price=12.5, stock=0)
fern == Plant("Fern", 12.5) # True
```
You get `__init__`, `__repr__` and `__eq__` for free.

## Options
| Option | Effect |
|---|---|
| `@dataclass(order=True)` | `<`, `>`, ... compare fields in order |
| `@dataclass(frozen=True)` | read-only fields, hashable |
| `field(default_factory=list)` | a fresh list per object |

```python
from dataclasses import dataclass, field

@dataclass
class Shelf:
    label: str
    pots: list = field(default_factory=list)

    def __post_init__(self):          # runs after __init__
        if not self.label:
            raise ValueError("label is required")
```

## Enums
```python
from enum import Enum

class Phase(Enum):
    SEED = 1
    SPROUT = 2
    BLOOM = 3

Phase.SPROUT.name     # 'SPROUT'
Phase.SPROUT.value    # 2
Phase(3)              # Phase.BLOOM  (lookup by value)
list(Phase)           # all members, in order
Phase.SEED == 1       # False: members only equal themselves
```

## Named tuples
```python
from typing import NamedTuple

class Visit(NamedTuple):
    guest: str
    nights: int = 1

v = Visit("Lee", 3)
v.nights, v[1]             # 3 3
guest, nights = v          # unpacks like a tuple
v._replace(nights=4)       # new copy; v is unchanged
```

```python
from collections import namedtuple

Spot = namedtuple("Spot", ["x", "y"])
Spot(2, 5)                 # Spot(x=2, y=5)
```

## Which one?
| Need | Use |
|---|---|
| A fixed set of choices | `Enum` |
| A small read-only record | `NamedTuple` |
| A record with methods, changes or validation | `@dataclass` |
