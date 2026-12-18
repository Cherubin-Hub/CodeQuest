## Equality and hashing
```python
class Badge:
    def __init__(self, code, color):
        self.code = code
        self.color = color

    def __eq__(self, other):
        if not isinstance(other, Badge):
            return NotImplemented
        return (self.code, self.color) == (other.code, other.color)

    def __hash__(self):              # needed for sets and dict keys
        return hash((self.code, self.color))
```

## Ordering
```python
from functools import total_ordering

@total_ordering                      # fills in <=, >, >=
class Racer:
    def __init__(self, name, secs):
        self.name = name
        self.secs = secs

    def __eq__(self, other):
        return (self.secs, self.name) == (other.secs, other.name)

    def __lt__(self, other):         # used by sorted(), min(), max()
        return (self.secs, self.name) < (other.secs, other.name)
```

## Operators
| Expression | Method |
|---|---|
| `a + b` | `a.__add__(b)` |
| `a - b` | `a.__sub__(b)` |
| `a * 3` | `a.__mul__(3)` |
| `3 * a` | `a.__rmul__(3)` |
| `a / b` | `a.__truediv__(b)` |

```python
def __add__(self, other):
    return Points(self.value + other.value)   # return a NEW object
```

## Containers
| You write | Python calls |
|---|---|
| `len(box)` | `__len__` |
| `box[i]` | `__getitem__` |
| `x in box` | `__contains__` |
| `for x in box:` | `__iter__` |

```python
def __iter__(self):
    return iter(self._items)
```

## Callable objects
```python
class Scale:
    def __init__(self, factor):
        self.factor = factor

    def __call__(self, amount):
        return amount * self.factor

double = Scale(2)
double(21)        # 42
callable(double)  # True
```

## Printing
```python
def __str__(self):   # print(obj), f"{obj}"
    return "Gold badge"

def __repr__(self):  # lists, the console
    return "Badge('G7', 'gold')"
```
