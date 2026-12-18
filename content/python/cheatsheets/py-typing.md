## Basic hints
```python
city: str = "Lisbon"

def fare(km: float, night: bool = False) -> float:
    return km * (2.0 if night else 1.5)

def greet(name: str) -> None:   # returns nothing
    print(f"Hi {name}")
```
Hints are **not checked when the program runs**. Tools like mypy, pyright and your editor check them.

## Reading hints back
```python
fare.__annotations__
# {'km': <class 'float'>, 'night': <class 'bool'>, 'return': <class 'float'>}
```

## Collections
| Hint | Means |
|---|---|
| `list[int]` | list of ints |
| `set[str]` | set of strings |
| `dict[str, float]` | str keys, float values |
| `tuple[str, int]` | exactly a str then an int |
| `tuple[int, ...]` | any number of ints |
| `str \| None` | a str or `None` |
| `dict[str, list[int]]` | hints nest |

## TypedDict: the shape of a dict
```python
from typing import TypedDict

class Seat(TypedDict):
    row: str
    number: int

s: Seat = {"row": "C", "number": 7}   # still a plain dict
```

## Protocol: "anything with these methods"
```python
from typing import Protocol

class Describable(Protocol):
    def describe(self) -> str: ...

class Kite:                    # no inheritance needed
    def describe(self) -> str:
        return "A red kite"
```

## Generics (Python 3.12+)
```python
def newest[T](items: list[T]) -> T:
    return items[-1]

class Crate[T]:
    def __init__(self, item: T) -> None:
        self.item = item

Crate[int](5)
```
