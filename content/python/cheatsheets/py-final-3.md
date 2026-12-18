## Abstract base class
```python
from abc import ABC, abstractmethod

class Badge(ABC):
    @abstractmethod
    def points(self):
        pass

    def label(self):                           # shared by every subclass
        return f"{type(self).__name__}: {self.points()} pts"

Badge()        # TypeError: can't instantiate abstract class
```

## Reusing a parent's __init__
```python
class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)
```

## Sorting your own objects
```python
def __lt__(self, other):
    return self.area() < other.area()

sorted(shapes)     # smallest first
max(shapes)        # also works with only __lt__
```

## Container special methods
| You write | Python calls |
|---|---|
| `len(box)` | `__len__` |
| `box[0]`, `box[-1]` | `__getitem__` |
| `"x" in box` | `__contains__` |
| `for item in box` | `__iter__` |
| `box + other` | `__add__` |

## Generator methods
```python
def __iter__(self):
    for item in self.items:
        yield item

def by_tag(self, tag):
    for item in self:
        if item.tag == tag:
            yield item

def on_repeat(self, count):
    if not self.items:
        return                                 # yields nothing
    for i in range(count):
        yield self.items[i % len(self.items)]
```

## Final checklist
| Check | Why |
|---|---|
| `__add__` returns a new object | originals must not change |
| Copy lists you're given: `list(items)` | the caller's list stays separate |
| Format time as `m:ss` with `:02d` | `1:05`, not `1:5` |
| Test empty collections | `% len(...)` fails on 0 |
