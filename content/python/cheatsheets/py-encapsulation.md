## Internal names
```python
class Locker:
    def __init__(self):
        self._items = []         # internal by convention
        self.__pin = "0420"      # name-mangled to _Locker__pin

locker = Locker()
locker._items                    # works, but don't from outside
locker.__pin                     # AttributeError
locker._Locker__pin              # '0420' (not real security)
```

| Name | Meaning |
|---|---|
| `name` | public |
| `_name` | internal: use the methods instead |
| `__name` | mangled to `_Class__name` |
| `__name__` | special method, never mangled |

## Read-only property
```python
class Pizza:
    def __init__(self, slices, eaten):
        self.slices = slices
        self.eaten = eaten

    @property
    def left(self):
        return self.slices - self.eaten

Pizza(8, 3).left         # 5 (no parentheses)
```

## Property with a setter
```python
class Cake:
    def __init__(self, price):
        self.price = price       # runs the setter

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value <= 0:
            raise ValueError("Price must be above 0")
        self._price = value      # store in _price, not price
```

## Class methods (alternative constructors)
```python
class Hike:
    def __init__(self, trail, km):
        self.trail = trail
        self.km = km

    @classmethod
    def from_string(cls, text):
        trail, km = text.split("/")
        return cls(trail.strip(), float(km))

Hike.from_string("Fox Hollow / 6.5")
```

## Static methods
```python
class Roastery:
    @staticmethod
    def kg_to_lb(kg):
        return round(kg * 2.2046, 1)

Roastery.kg_to_lb(10)     # 22.0
```

## Which method kind?
| Kind | Gets | Use for |
|---|---|---|
| instance method | `self` | one object's data |
| `@classmethod` | `cls` | `from_...` constructors, class attributes |
| `@staticmethod` | nothing extra | helpers and checks |
