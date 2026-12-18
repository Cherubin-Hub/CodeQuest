---
title: Methods
kind: theory_practice
---
=== theory
A **method** is a function defined inside a class. Its first parameter is always `self`, so it can read and change the object's attributes.

```python
class Candle:
    def __init__(self, scent, hours):
        self.scent = scent
        self.hours = hours

    def is_lit_enough(self, needed):
        return self.hours >= needed

    def burn(self, used):
        if self.is_lit_enough(used):
            self.hours -= used
            return f"Burned {used} h of {self.scent}"
        return f"Only {self.hours} h left"

vanilla = Candle("vanilla", 5)
print(vanilla.burn(3))
print(vanilla.burn(3))
```

```
Burned 3 h of vanilla
Only 2 h left
```

When you call `vanilla.burn(3)`, Python passes `vanilla` as `self` and `3` as `used`.

Notice that `burn` calls another method with `self.is_lit_enough(used)`. Inside a class, always reach your own methods and attributes through `self.` because a bare `is_lit_enough(used)` would raise a `NameError`.

Methods keep the rules for an object in one place: anyone using a `Candle` just calls `burn()` and can't forget the check.
=== task
Create a class `CoffeeBag`. Its `__init__` takes `origin` and `grams` and stores them. Add three methods:

- `can_brew(self, cups)` returns `True` if the bag has at least `cups * 18` grams, otherwise `False`.
- `brew(self, cups)` calls `self.can_brew(cups)`. If it's `True`, it removes `cups * 18` grams and returns `"Brewed <cups> cups of <origin>"`. Otherwise it changes nothing and returns `"Not enough <origin> beans"`.
- `label(self)` returns `"<origin>: <grams> g left"`.

The program at the bottom is already written. It should print:

```
Brewed 3 cups of Kenya
Not enough Kenya beans
Kenya: 196 g left
```
=== hint
`brew` starts with `if self.can_brew(cups):`. Then `self.grams -= cups * 18`.
=== starter
class CoffeeBag:
    def __init__(self, origin, grams):
        self.origin = origin
        self.grams = grams

    def can_brew(self, cups):
        # Your code here
        pass

    def brew(self, cups):
        # Your code here
        pass

    def label(self):
        # Your code here
        pass


bag = CoffeeBag("Kenya", 250)
print(bag.brew(3))
print(bag.brew(11))
print(bag.label())
=== solution
class CoffeeBag:
    def __init__(self, origin, grams):
        self.origin = origin
        self.grams = grams

    def can_brew(self, cups):
        return self.grams >= cups * 18

    def brew(self, cups):
        if self.can_brew(cups):
            self.grams -= cups * 18
            return f"Brewed {cups} cups of {self.origin}"
        return f"Not enough {self.origin} beans"

    def label(self):
        return f"{self.origin}: {self.grams} g left"


bag = CoffeeBag("Kenya", 250)
print(bag.brew(3))
print(bag.brew(11))
print(bag.label())
=== tests
expr | can_brew checks the grams | CoffeeBag("Peru", 36).can_brew(2) is True and CoffeeBag("Peru", 35).can_brew(2) is False
expr | brew uses up the beans | (lambda b: b.brew(2) == "Brewed 2 cups of Brazil" and b.grams == 64 and b.label() == "Brazil: 64 g left")(CoffeeBag("Brazil", 100))
expr | brew refuses when beans run out | (lambda b: b.brew(4) == "Not enough Peru beans" and b.grams == 50)(CoffeeBag("Peru", 50))
code | brew calls self.can_brew() | /self\.can_brew\s*\(/
output | Prints the brewing log | Brewed 3 cups of Kenya\nNot enough Kenya beans\nKenya: 196 g left
=== quiz
? What does this print?
```python
class Lamp:
    def __init__(self):
        self.on = False

    def toggle(self):
        self.on = not self.on

desk = Lamp()
desk.toggle()
desk.toggle()
desk.toggle()
print(desk.on)
```
- `False`
+ `True`
- `None`
> Each call flips the value: `True`, `False`, then `True` again.

? Inside a method, how do you call another method of the same object named `refill`?
- `refill()`
+ `self.refill()`
- `Lamp.refill()`
> Methods live on the object, so you reach them through `self`. A bare `refill()` raises a `NameError`.

? A method is defined as `def add(self, amount):`. How many arguments do you pass when you call it?
- Two: the object and the amount, like `obj.add(obj, 5)`
+ One: `obj.add(5)`
- None, because `self` holds everything
> Python fills in `self` with the object before the dot, so you pass only `amount`.
