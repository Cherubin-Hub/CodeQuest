---
title: Step 4: The Shelter Report
kind: theory_practice
xp: 15
---
=== theory
Last step: a report for the volunteers' noticeboard. Two tools from this level make it short.

- `__str__` gives the shelter a friendly summary, so `print(shelter)` just works.
- **Polymorphism** builds the animal lines: every animal answers `describe()` and `needs()` in its own way, so the report never checks whether it's holding a dog, a cat or a rabbit.

Collect the lines in a list, then join them:

```python
def menu(self):
    lines = [f"{self.name} menu"]
    for dish in self.dishes:
        lines.append(f"- {dish.label()}")
    return "\n".join(lines)
```

Returning the text instead of printing it makes the method easy to test and reuse.
=== task
Inside `Shelter`, at the `# Step 4` comment:

1. Add `__str__(self)`, returning `"<name>: <count> animals, <count> available"`.
2. Add `report(self)`, which **returns** one string of lines joined with `"\n"`:
   - first line: `str(self)`
   - then one line per animal, in order: `"- <describe()>: <status>"`, where the status is `"adopted by <adopter>"` if the animal is adopted, otherwise `"needs <needs()>"`.
   - Don't check types: let each animal's own methods do the work.

At the bottom, print `shelter.report()`.

New lines at the end of the output:

```
Happy Paws: 4 animals, 3 available
- Biscuit the rabbit, age 2: needs food and a warm bed
- Pepper the parrot, age 5: needs food and a warm bed
- Maple the dog, age 3 (medium): adopted by Jo
- Miso the cat, age 7: needs a scratching post
```
=== hint
The adopter's name is in `self.adoptions[animal.name]`. A conditional expression picks the status in one line.
=== starter
# Pet Shelter
class Animal:
    def __init__(self, name, species, age):
        self.name = name
        self.species = species
        self.age = age
        self.adopted = False

    def describe(self):
        return f"{self.name} the {self.species}, age {self.age}"

    def needs(self):
        return "food and a warm bed"


def show_animals(animal_list):
    print(f"Shelter has {len(animal_list)} animals")
    for animal in animal_list:
        print(f"{animal.describe()}: needs {animal.needs()}")


animals = [Animal("Biscuit", "rabbit", 2), Animal("Pepper", "parrot", 5)]
show_animals(animals)


class Dog(Animal):
    def __init__(self, name, age, size):
        super().__init__(name, "dog", age)
        self.size = size

    def describe(self):
        return f"{super().describe()} ({self.size})"

    def needs(self):
        return "daily walks"


class Cat(Animal):
    def __init__(self, name, age):
        super().__init__(name, "cat", age)

    def needs(self):
        return "a scratching post"


animals.append(Dog("Maple", 3, "medium"))
animals.append(Cat("Miso", 7))
show_animals(animals)


class Shelter:
    def __init__(self, name):
        self.name = name
        self.animals = []
        self.adoptions = {}

    def admit(self, animal):
        self.animals.append(animal)

    def find(self, name):
        for animal in self.animals:
            if animal.name == name:
                return animal
        raise ValueError(f"No animal named {name}")

    def adopt(self, name, adopter):
        animal = self.find(name)
        if animal.adopted:
            raise ValueError(f"{name} is already adopted")
        animal.adopted = True
        self.adoptions[name] = adopter
        return f"{adopter} adopted {name}!"

    def available(self):
        return [animal for animal in self.animals if not animal.adopted]

    # Step 4: add __str__() and report() here


shelter = Shelter("Happy Paws")
for animal in animals:
    shelter.admit(animal)

print(shelter.adopt("Maple", "Jo"))
try:
    shelter.adopt("Maple", "Sam")
except ValueError as e:
    print(f"Error: {e}")
try:
    shelter.adopt("Comet", "Lee")
except ValueError as e:
    print(f"Error: {e}")
print(f"Available: {len(shelter.available())}")

# Step 4: print the shelter report

=== solution
# Pet Shelter
class Animal:
    def __init__(self, name, species, age):
        self.name = name
        self.species = species
        self.age = age
        self.adopted = False

    def describe(self):
        return f"{self.name} the {self.species}, age {self.age}"

    def needs(self):
        return "food and a warm bed"


def show_animals(animal_list):
    print(f"Shelter has {len(animal_list)} animals")
    for animal in animal_list:
        print(f"{animal.describe()}: needs {animal.needs()}")


animals = [Animal("Biscuit", "rabbit", 2), Animal("Pepper", "parrot", 5)]
show_animals(animals)


class Dog(Animal):
    def __init__(self, name, age, size):
        super().__init__(name, "dog", age)
        self.size = size

    def describe(self):
        return f"{super().describe()} ({self.size})"

    def needs(self):
        return "daily walks"


class Cat(Animal):
    def __init__(self, name, age):
        super().__init__(name, "cat", age)

    def needs(self):
        return "a scratching post"


animals.append(Dog("Maple", 3, "medium"))
animals.append(Cat("Miso", 7))
show_animals(animals)


class Shelter:
    def __init__(self, name):
        self.name = name
        self.animals = []
        self.adoptions = {}

    def admit(self, animal):
        self.animals.append(animal)

    def find(self, name):
        for animal in self.animals:
            if animal.name == name:
                return animal
        raise ValueError(f"No animal named {name}")

    def adopt(self, name, adopter):
        animal = self.find(name)
        if animal.adopted:
            raise ValueError(f"{name} is already adopted")
        animal.adopted = True
        self.adoptions[name] = adopter
        return f"{adopter} adopted {name}!"

    def available(self):
        return [animal for animal in self.animals if not animal.adopted]

    def __str__(self):
        return f"{self.name}: {len(self.animals)} animals, {len(self.available())} available"

    def report(self):
        lines = [str(self)]
        for animal in self.animals:
            if animal.adopted:
                status = f"adopted by {self.adoptions[animal.name]}"
            else:
                status = f"needs {animal.needs()}"
            lines.append(f"- {animal.describe()}: {status}")
        return "\n".join(lines)


shelter = Shelter("Happy Paws")
for animal in animals:
    shelter.admit(animal)

print(shelter.adopt("Maple", "Jo"))
try:
    shelter.adopt("Maple", "Sam")
except ValueError as e:
    print(f"Error: {e}")
try:
    shelter.adopt("Comet", "Lee")
except ValueError as e:
    print(f"Error: {e}")
print(f"Available: {len(shelter.available())}")

print(shelter.report())
=== tests
output | Prints the full step 4 output | Shelter has 2 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nShelter has 4 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nMaple the dog, age 3 (medium): needs daily walks\nMiso the cat, age 7: needs a scratching post\nJo adopted Maple!\nError: Maple is already adopted\nError: No animal named Comet\nAvailable: 3\nHappy Paws: 4 animals, 3 available\n- Biscuit the rabbit, age 2: needs food and a warm bed\n- Pepper the parrot, age 5: needs food and a warm bed\n- Maple the dog, age 3 (medium): adopted by Jo\n- Miso the cat, age 7: needs a scratching post
expr | str() summarises the shelter | str(Shelter("Den")) == "Den: 0 animals, 0 available" and ((s := Shelter("Den")).admit(Cat("Ivy", 4)) or s.admit(Dog("Bo", 1, "large")) or (s.adopt("Bo", "Kim") and str(s) == "Den: 2 animals, 1 available"))
expr | report() returns the summary and one line per animal | (s := Shelter("Den")).admit(Cat("Ivy", 4)) or s.admit(Dog("Bo", 1, "large")) or (s.adopt("Bo", "Kim") and s.report() == "Den: 2 animals, 1 available\n- Ivy the cat, age 4: needs a scratching post\n- Bo the dog, age 1 (large): adopted by Kim")
code | Defines __str__ | /def\s+__str__\s*\(\s*self\s*\)/
nocode | No type checks in the report | /isinstance\s*\(|\btype\s*\(/
