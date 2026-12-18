## A base class
```python
class Animal:
    def __init__(self, name, species, age):
        self.name = name
        self.species = species
        self.age = age
        self.adopted = False          # every animal starts without a home

    def describe(self):
        return f"{self.name} the {self.species}, age {self.age}"
```

## Subclasses that fill in the details
```python
class Dog(Animal):
    def __init__(self, name, age, size):
        super().__init__(name, "dog", age)   # species set for you
        self.size = size

    def describe(self):                      # extend the parent
        return f"{super().describe()} ({self.size})"

    def needs(self):                         # override
        return "daily walks"
```

## A class that manages other objects
```python
class Shelter:
    def __init__(self, name):
        self.name = name
        self.animals = []        # the animals it holds
        self.adoptions = {}      # animal name -> adopter
```

## Validate inside the class, handle outside
```python
def find(self, name):
    for animal in self.animals:
        if animal.name == name:
            return animal
    raise ValueError(f"No animal named {name}")   # only after the loop

try:
    shelter.adopt("Comet", "Lee")
except ValueError as e:
    print(f"Error: {e}")
```

## Filter with a comprehension
```python
def available(self):
    return [a for a in self.animals if not a.adopted]
```

## A report built from lines
```python
def report(self):
    lines = [str(self)]                      # uses __str__
    for animal in self.animals:
        lines.append(f"- {animal.describe()}")   # polymorphism
    return "\n".join(lines)
```
