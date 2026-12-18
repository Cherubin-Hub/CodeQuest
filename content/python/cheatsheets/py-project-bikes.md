## Data models
```python
from dataclasses import dataclass
from enum import Enum

class Kind(Enum):
    ROAD = "road"
    GRAVEL = "gravel"

@dataclass
class Bike:
    code: str
    kind: Kind
    rate: float
    available: bool = True     # defaults come last
```

## A container class
```python
class Fleet:
    def __init__(self):
        self._bikes = {}                       # code -> Bike

    def __len__(self):
        return len(self._bikes)                # len(fleet)

    def __iter__(self):
        return iter(self._bikes.values())      # for bike in fleet

    def __contains__(self, code):
        return code in self._bikes             # "R-1" in fleet
```

## Validate, then act
```python
def rent(self, code, hours, pricing):
    if code not in self:
        raise ValueError(f"Unknown bike: {code}")
    if hours < 1:
        raise ValueError("Hours must be at least 1")
    bike = self._bikes[code]
    bike.available = False
    return round(pricing(bike, hours), 2)      # strategy decides the price
```

## Pricing strategies
```python
def standard(bike, hours):
    return bike.rate * hours

def capped(bike, hours):
    return min(bike.rate * hours, bike.rate * 6)

fleet.rent("R-1", 3, capped)
```

## Sorting and printing
```python
def __lt__(self, other):                       # inside Bike
    return (self.rate, self.code) < (other.rate, other.code)

def __str__(self):
    return f"{self.code} {self.kind.value:<8} ${self.rate:.2f}/h"

for bike in sorted(fleet):                     # uses __iter__ and __lt__
    print(bike)                                # uses __str__
```

## Computed totals
```python
@property
def revenue(self):
    return sum(rental.cost for rental in self.rentals)
```
