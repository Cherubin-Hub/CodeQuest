---
title: Step 3: Adoption Day
kind: theory_practice
xp: 15
---
=== theory
Families are lining up! A `Shelter` class will hold the animals and handle adoptions. It **has** a list of animals and a dict that remembers who adopted whom.

Adoptions can go wrong: a name might not exist, or the animal may already have a home. The `Shelter` methods `raise ValueError` with a clear message, and the code that calls them decides what to do:

```python
def borrow(self, title):
    book = self.find(title)          # raises if missing
    if book.on_loan:
        raise ValueError(f"{title} is already on loan")
    book.on_loan = True
```

Keeping the checks inside the class means no part of the program can adopt the same pet twice by accident.
=== task
Below the `# Step 3` comment, write a class `Shelter`:

1. `__init__(self, name)` stores `name`, an empty list `self.animals` and an empty dict `self.adoptions`.
2. `admit(self, animal)` appends the animal to `self.animals`.
3. `find(self, name)` returns the animal with that name. If there isn't one, it raises `ValueError("No animal named <name>")`.
4. `adopt(self, name, adopter)` finds the animal. If it's already adopted, it raises `ValueError("<name> is already adopted")`. Otherwise it sets the animal's `adopted` to `True`, records `self.adoptions[name] = adopter` and returns `"<adopter> adopted <name>!"`.
5. `available(self)` returns a list of the animals that aren't adopted.

Then:

6. Create `shelter = Shelter("Happy Paws")` and admit every animal in `animals`.
7. Print `shelter.adopt("Maple", "Jo")`.
8. Try `shelter.adopt("Maple", "Sam")` and then `shelter.adopt("Comet", "Lee")`, each in its own `try`. For each `ValueError`, print `Error: <message>`.
9. Print `Available: <number of available animals>`.

New lines at the end of the output:

```
Jo adopted Maple!
Error: Maple is already adopted
Error: No animal named Comet
Available: 3
```
=== hint
In `find()`, loop over `self.animals` and `return` as soon as a name matches; the `raise` goes after the loop. Catch with `except ValueError as e:` and print `f"Error: {e}"`.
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

# Step 3: write the Shelter class, admit the animals and run the adoptions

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
=== tests
output | Prints the full step 3 output | Shelter has 2 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nShelter has 4 animals\nBiscuit the rabbit, age 2: needs food and a warm bed\nPepper the parrot, age 5: needs food and a warm bed\nMaple the dog, age 3 (medium): needs daily walks\nMiso the cat, age 7: needs a scratching post\nJo adopted Maple!\nError: Maple is already adopted\nError: No animal named Comet\nAvailable: 3
expr | adopt() marks the animal and records the adopter | (s := Shelter("Den")).admit(Cat("Zed", 1)) or (s.adopt("Zed", "Ann") == "Ann adopted Zed!" and s.adoptions == {"Zed": "Ann"} and s.find("Zed").adopted is True)
expr | adopt() raises ValueError for an unknown name | (s := Shelter("Den")).admit(Dog("Ace", 2, "small")) or __import__("unittest").TestCase().assertRaises(ValueError, s.adopt, "Ghost", "Kim") is None
expr | adopt() raises ValueError for an animal that's already adopted | (s := Shelter("Den")).admit(Dog("Ace", 2, "small")) or (s.adopt("Ace", "Kim") and __import__("unittest").TestCase().assertRaises(ValueError, s.adopt, "Ace", "Bo") is None and s.adoptions == {"Ace": "Kim"})
expr | available() lists the animals without a home | (s := Shelter("Den")).admit(Cat("Zed", 1)) or s.admit(Cat("Ivy", 4)) or (s.adopt("Zed", "Ann") and [a.name for a in s.available()] == ["Ivy"])
code | Raises ValueError | /raise\s+ValueError\s*\(/
