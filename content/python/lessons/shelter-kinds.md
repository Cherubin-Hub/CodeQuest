---
title: Step 2: Dogs and Cats
kind: theory_practice
xp: 15
---
=== theory
Two new arrivals! Dogs and cats are animals, but each has its own needs, so they're a natural fit for **subclasses**. Each one calls `super().__init__()` and fills in the species itself, so nobody has to type `"dog"` again:

```python
class Hawk(Bird):
    def __init__(self, name, wingspan):
        super().__init__(name, "hawk")
        self.wingspan = wingspan

    def diet(self):              # override
        return "fresh fish"
```

Because `show_animals()` only calls `describe()` and `needs()`, it already works with the new subclasses. Each animal answers with its own version.
=== task
Below the `# Step 2` comment:

1. Write `Dog(Animal)` with `__init__(self, name, age, size)`. It calls `super().__init__()` with the species `"dog"`, then stores `size`.
2. Override `Dog.describe()` to return the parent's description followed by `" (<size>)"`, and `Dog.needs()` to return `"daily walks"`.
3. Write `Cat(Animal)` with `__init__(self, name, age)`, which calls `super().__init__()` with the species `"cat"`. Override `needs()` to return `"a scratching post"`.
4. Append `Dog("Maple", 3, "medium")` and `Cat("Miso", 7)` to `animals`, then call `show_animals(animals)` again.

Full expected output:

```
Shelter has 2 animals
Biscuit the rabbit, age 2: needs food and a warm bed
Pepper the parrot, age 5: needs food and a warm bed
Shelter has 4 animals
Biscuit the rabbit, age 2: needs food and a warm bed
Pepper the parrot, age 5: needs food and a warm bed
Maple the dog, age 3 (medium): needs daily walks
Miso the cat, age 7: needs a scratching post
```
=== hint
In `Dog.describe()`, `return f"{super().describe()} ({self.size})"`. `Cat` doesn't need its own `describe()`.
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

# Step 2: write Dog and Cat, add Maple and Miso, then show the animals again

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
=== tests
output | Prints the full step 2 output | Shelter has 2 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nShelter has 4 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nMaple the dog, age 3 (medium): needs daily walks\nMiso the cat, age 7: needs a scratching post
expr | Dog is an Animal with a size | issubclass(Dog, Animal) and (d := Dog("Juniper", 6, "large")).species == "dog" and d.size == "large" and d.adopted is False
expr | Dog overrides describe() and needs() | Dog("Juniper", 6, "large").describe() == "Juniper the dog, age 6 (large)" and Dog("Juniper", 6, "large").needs() == "daily walks"
expr | Cat is an Animal with its own needs | issubclass(Cat, Animal) and Cat("Clover", 2).describe() == "Clover the cat, age 2" and Cat("Clover", 2).needs() == "a scratching post"
code | Calls super().__init__() | /super\(\s*\)\.__init__\s*\(/
