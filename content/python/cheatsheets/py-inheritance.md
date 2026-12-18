## Subclasses
```python
class Module:
    def __init__(self, name):
        self.name = name

    def status(self):
        return f"{self.name}: online"


class Greenhouse(Module):   # Greenhouse inherits from Module
    def water(self):
        return f"{self.name}: sprinklers on"


Greenhouse("Dome 2").status()   # inherited: 'Dome 2: online'
```

## super(): run the parent's version
```python
class Blend(Coffee):
    def __init__(self, origin, grams, beans):
        super().__init__(origin, grams)   # parent's setup first
        self.beans = beans                # then the extras

    def label(self):
        return super().label() + f", {self.beans} beans"
```

## Overriding
```python
class RainGauge(Sensor):
    def unit(self):          # same name: replaces Sensor.unit()
        return "mm"
```
Parent methods that call `self.unit()` use the override too.

| Want the subclass to... | Do this |
|---|---|
| behave the same | inherit, write nothing |
| behave differently | override the method |
| do the same plus more | override and call `super()` |

## Checking types
```python
isinstance(obj, Fish)                 # Fish or any subclass
isinstance(obj, (Shark, Jellyfish))   # any of these
issubclass(Shark, Fish)               # compares classes
type(obj) == Fish                     # exact class only (avoid)
```

## Polymorphism and duck typing
```python
for act in [Band(), DJ(), Choir()]:
    print(act.soundcheck())   # each class answers its own way
```
No shared parent needed: an object only has to have the method.

## Abstract base classes
```python
from abc import ABC, abstractmethod


class Membership(ABC):
    @abstractmethod
    def monthly_fee(self):
        pass

    def yearly_fee(self):             # normal methods are fine too
        return self.monthly_fee() * 12


Membership()   # TypeError: can't create an abstract class
```
A subclass can be created only once it overrides every abstract method.
