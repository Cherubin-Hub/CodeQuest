---
title: Your First Class
kind: theory_practice
---
=== theory
So far you've kept related values in separate variables or in a dict. A **class** lets you design your own kind of value: a blueprint that bundles data together. Each value built from the blueprint is an **object** (or **instance**).

```python
class Cupcake:
    def __init__(self, flavor, price):
        self.flavor = flavor
        self.price = price

treat = Cupcake("lemon", 3)
print(treat.flavor, treat.price)
```

```
lemon 3
```

How it works:

- `class Cupcake:` starts the blueprint. Class names use `CapitalWords`.
- `__init__` (two underscores on each side) runs automatically every time you create an object. It sets the object up.
- `self` is the new object itself. `self.flavor = flavor` stores the value **on** that object.
- `Cupcake("lemon", 3)` creates an object. You pass every argument except `self`, because Python fills that in for you.

Read the stored values with a dot: `treat.flavor`. Printing the object itself shows something like `<__main__.Cupcake object at 0x...>`. You'll make that friendlier later in this chapter.
=== task
Create a class `Trail` whose `__init__` takes `name` and `km` and stores them as `self.name` and `self.km`.

Then create two trails, `ridge = Trail("Eagle Ridge", 7)` and `lake = Trail("Mirror Lake", 4)`, and print one line for each:

```
Eagle Ridge: 7 km
Mirror Lake: 4 km
```
=== hint
Inside `__init__`, write `self.name = name` and `self.km = km`. Then `print(f"{ridge.name}: {ridge.km} km")`.
=== starter
# Define the Trail class here


# Create ridge and lake, then print them

=== solution
class Trail:
    def __init__(self, name, km):
        self.name = name
        self.km = km


ridge = Trail("Eagle Ridge", 7)
lake = Trail("Mirror Lake", 4)
print(f"{ridge.name}: {ridge.km} km")
print(f"{lake.name}: {lake.km} km")
=== tests
code | Defines the Trail class with __init__ | /class\s+Trail\b[\s\S]*def\s+__init__\s*\(\s*self\s*,/
expr | Trail stores name and km | Trail("Pine Loop", 12).name == "Pine Loop" and Trail("Pine Loop", 12).km == 12
expr | Creates ridge and lake | ridge.name == "Eagle Ridge" and ridge.km == 7 and lake.name == "Mirror Lake" and lake.km == 4
output | Prints both trails | Eagle Ridge: 7 km\nMirror Lake: 4 km
=== quiz
? What does `self` refer to inside `__init__`?
- The class itself
+ The new object being set up
- The first argument you passed when creating the object
> Python passes the freshly created object in as `self`, so `self.name = name` stores the value on that object.

? What does this print?
```python
class Planet:
    def __init__(self, name, moons):
        self.name = name
        self.moons = moons

p = Planet("Kepler", 2)
print(p.moons)
```
- `Kepler`
+ `2`
- `moons`
- An error, because `self` wasn't passed
> `Planet("Kepler", 2)` stores `2` as `p.moons`. You never pass `self` yourself.

? When does `__init__` run?
- Only when you call `obj.__init__()` yourself
- Once, when the class is defined
+ Every time a new object is created from the class
> Writing `Planet("Kepler", 2)` creates the object and runs `__init__` on it straight away.
