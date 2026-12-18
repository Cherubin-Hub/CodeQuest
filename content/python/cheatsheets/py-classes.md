## Defining a class
```python
class Trail:
    def __init__(self, name, km):
        self.name = name      # instance attribute
        self.km = km
        self.hikers = 0       # starting value, not a parameter

ridge = Trail("Eagle Ridge", 7)   # don't pass self
print(ridge.name)                 # Eagle Ridge
```

## Instance attributes
```python
ridge.hikers += 3        # change one object
lake = Trail("Mirror Lake", 4)
lake.hikers              # 0  (each object has its own)
```

## Methods
```python
class CoffeeBag:
    def __init__(self, grams):
        self.grams = grams

    def can_brew(self, cups):
        return self.grams >= cups * 18

    def brew(self, cups):
        if self.can_brew(cups):      # call other methods via self
            self.grams -= cups * 18
            return True
        return False

bag = CoffeeBag(250)
bag.brew(3)              # Python passes bag as self
```

## Class attributes
```python
class Ticket:
    price = 12           # shared constant
    sold = 0             # shared counter

    def __init__(self, visitor):
        self.visitor = visitor
        Ticket.sold += 1         # update through the class
        self.number = Ticket.sold

Ticket.price = 15        # changes it for every ticket
```

| Where | Belongs to | Example |
|---|---|---|
| `self.x = ...` in a method | one object | name, balance |
| `x = ...` in the class body | the class, shared | constants, counters |

Avoid `self.sold += 1`: it creates a separate attribute on that one object.

## Printing objects
```python
class Kite:
    def __init__(self, color):
        self.color = color

    def __str__(self):           # print(), str(), f-strings
        return f"{self.color} kite"

    def __repr__(self):          # repr(), lists, debugging
        return f"Kite({self.color!r})"

print(Kite("red"))       # red kite
print([Kite("red")])     # [Kite('red')]
```

Both must `return` a string. Without `__str__`, Python uses `__repr__`.
