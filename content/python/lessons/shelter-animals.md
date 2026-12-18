---
title: Step 1: Meet the Animals
kind: theory_practice
xp: 15
---
=== theory
Welcome to **Happy Paws**, a pet shelter that needs a program! Over four steps you'll model its animals with classes, add dogs and cats as subclasses, manage adoptions in a `Shelter` class, and print a tidy report.

Every animal at the shelter has a name, a species and an age, and starts out not adopted. That's a perfect fit for a class. A small helper function can then show any list of animals:

```python
def show_crew(crew):
    print(f"Crew of {len(crew)}")
    for member in crew:
        print(member.badge())
```

Because the function takes the list as a parameter, you can call it again later, whenever the list has changed.
=== task
1. Write a class `Animal` whose `__init__(self, name, species, age)` stores `name`, `species` and `age`, and sets `self.adopted = False`.
2. Give it `describe()`, returning `"<name> the <species>, age <age>"`.
3. Give it `needs()`, returning `"food and a warm bed"`.
4. Write `show_animals(animal_list)`: it prints `Shelter has <count> animals`, then one line per animal: `<describe()>: needs <needs()>`.
5. Create `animals = [Animal("Biscuit", "rabbit", 2), Animal("Pepper", "parrot", 5)]` and call `show_animals(animals)`.

Expected output:

```
Shelter has 2 animals
Biscuit the rabbit, age 2: needs food and a warm bed
Pepper the parrot, age 5: needs food and a warm bed
```
=== hint
Inside the loop: `print(f"{animal.describe()}: needs {animal.needs()}")`.
=== starter
# Pet Shelter
# Step 1: write the Animal class, show_animals() and the animals list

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
=== tests
output | Prints the two animals | Shelter has 2 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed
expr | Animal stores its details and starts not adopted | (a := Animal("Tofu", "hamster", 1)).name == "Tofu" and a.species == "hamster" and a.age == 1 and a.adopted is False
expr | describe() and needs() return the right text | Animal("Tofu", "hamster", 1).describe() == "Tofu the hamster, age 1" and Animal("Tofu", "hamster", 1).needs() == "food and a warm bed"
expr | animals holds Biscuit and Pepper | len(animals) == 2 and [a.name for a in animals] == ["Biscuit", "Pepper"] and all(isinstance(a, Animal) for a in animals)
code | Defines the Animal class | /class\s+Animal\b/
