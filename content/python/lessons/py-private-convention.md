---
title: Private by Convention
kind: theory_practice
---
=== theory
Some attributes are part of how a class works inside, not something other code should poke at. Python has no `private` keyword. Instead, programmers agree on a **naming convention**: a name that starts with **one underscore** means "internal, please don't touch from outside".

```python
class Locker:
    def __init__(self, owner):
        self.owner = owner      # public: use freely
        self._items = []        # internal: use the methods

    def store(self, item):
        self._items.append(item)

    def count(self):
        return len(self._items)
```

Nothing stops `locker._items` from working. The underscore is a polite signal, and other code should call `store()` and `count()` instead.

A name with **two leading underscores**, like `self.__pin`, triggers **name mangling**: inside the class Python quietly renames it to `self._Locker__pin`. Outside, `locker.__pin` raises an `AttributeError`. Mangling exists mainly to stop subclasses from clashing with names by accident, so it isn't real security either.

Use a single underscore by default. Names with underscores on **both** sides, like `__init__`, are special methods and are never mangled.
=== task
Create a class `Greenhouse`:

- `__init__(self, name)` stores `name`, sets the internal list `self._readings = []`, and sets `self.__door_code = "4417"`.
- `add_reading(self, temp)` appends `temp` to `_readings`.
- `average(self)` returns the average of the readings rounded to 1 decimal place, or `0` when there are no readings.
- `unlock(self, code)` returns `True` if `code` equals the door code, otherwise `False`.

The program at the bottom is already written. It should print:

```
Sunny Dome average: 21.5
Unlock with 1234: False
Unlock with 4417: True
No direct access to the door code
```
=== hint
`average` can start with `if not self._readings: return 0`. Inside the class, `self.__door_code` works normally.
=== starter
class Greenhouse:
    def __init__(self, name):
        self.name = name
        # Set _readings and __door_code here

    def add_reading(self, temp):
        # Your code here
        pass

    def average(self):
        # Your code here
        pass

    def unlock(self, code):
        # Your code here
        pass


dome = Greenhouse("Sunny Dome")
for temp in [20, 22.5, 22]:
    dome.add_reading(temp)
print(f"{dome.name} average: {dome.average()}")
print("Unlock with 1234:", dome.unlock("1234"))
print("Unlock with 4417:", dome.unlock("4417"))

try:
    print(dome.__door_code)
except AttributeError:
    print("No direct access to the door code")
=== solution
class Greenhouse:
    def __init__(self, name):
        self.name = name
        self._readings = []
        self.__door_code = "4417"

    def add_reading(self, temp):
        self._readings.append(temp)

    def average(self):
        if not self._readings:
            return 0
        return round(sum(self._readings) / len(self._readings), 1)

    def unlock(self, code):
        return code == self.__door_code


dome = Greenhouse("Sunny Dome")
for temp in [20, 22.5, 22]:
    dome.add_reading(temp)
print(f"{dome.name} average: {dome.average()}")
print("Unlock with 1234:", dome.unlock("1234"))
print("Unlock with 4417:", dome.unlock("4417"))

try:
    print(dome.__door_code)
except AttributeError:
    print("No direct access to the door code")
=== tests
expr | Readings are kept in _readings | (lambda g: (g.add_reading(10), g.add_reading(13), g._readings == [10, 13] and g.average() == 11.5)[-1])(Greenhouse("Fern House"))
expr | average() is 0 with no readings | Greenhouse("Empty").average() == 0
expr | The door code is name-mangled | Greenhouse("Moss")._Greenhouse__door_code == "4417" and Greenhouse("Moss").unlock("4417") is True
code | Uses a single-underscore internal list | /self\._readings\s*=\s*\[\s*\]/
output | Prints the greenhouse report | Sunny Dome average: 21.5\nUnlock with 1234: False\nUnlock with 4417: True\nNo direct access to the door code
=== quiz
? What does a single leading underscore, as in `self._stock`, mean?
- Python blocks any access to it from outside the class
+ It's a convention: the attribute is internal, so outside code shouldn't use it
- It makes the attribute shared by all objects
> Python doesn't enforce it. It's a signal to other programmers to use the class's methods instead.

? Inside `class Vault`, `__init__` sets `self.__key = 7`. Which line works **outside** the class?
- `print(v.__key)`
+ `print(v._Vault__key)`
- `print(v.key)`
> Name mangling renames `__key` to `_Vault__key`. The plain `v.__key` raises an `AttributeError`.

? Why isn't `__init__` name-mangled?
- Because it's defined first
+ Because names with two underscores on both sides are special methods, not mangled
- It is mangled, but Python undoes it automatically
> Only names that start with two underscores and don't end with two are mangled.
