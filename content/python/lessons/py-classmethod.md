---
title: Alternative Constructors with @classmethod
kind: theory_practice
---
=== theory
Data often arrives in different shapes: a line of text, a dict from JSON. Instead of making callers unpack it themselves, give your class extra ways to be created. These **alternative constructors** are class methods.

```python
class Hike:
    def __init__(self, trail, km):
        self.trail = trail
        self.km = km

    @classmethod
    def from_string(cls, text):
        trail, km = text.split("/")
        return cls(trail.strip(), float(km))

walk = Hike.from_string("Fox Hollow / 6.5")
print(walk.trail, walk.km)
```

```
Fox Hollow 6.5
```

With `@classmethod` above it, the method receives the **class** as its first parameter instead of an object. By convention it's named `cls`. You call it on the class itself: `Hike.from_string(...)`.

Inside, `cls(...)` works exactly like `Hike(...)`: it creates the object, and `__init__` runs as usual. Prefer `cls` over the class name, because then the method keeps working for classes built on top of this one later.

Name them `from_<something>` so the code reads naturally: `Hike.from_string(...)`, `Hike.from_dict(...)`.
=== task
Create a class `LibraryBook`. `__init__(self, title, author, year)` stores all three. Add:

- `@classmethod from_string(cls, text)`: the text looks like `"Maps of Moss; L. Brandt; 2021"`. Split it on `";"`, strip the spaces from each part, turn the year into an `int`, and return `cls(...)`.
- `@classmethod from_dict(cls, data)`: `data` has the keys `"title"`, `"author"` and `"year"`. Return `cls(...)`.
- `__str__`, returning `"<title> by <author> (<year>)"`.

The program at the bottom is already written. It should print:

```
The Quiet Comet by R. Okafor (2019)
Maps of Moss by L. Brandt (2021)
Tides at Noon by S. Iyer (2016)
```
=== hint
`title, author, year = text.split(";")`, then `return cls(title.strip(), author.strip(), int(year))`.
=== starter
class LibraryBook:
    def __init__(self, title, author, year):
        self.title = title
        self.author = author
        self.year = year

    # Add from_string, from_dict and __str__ here


shelf = [
    LibraryBook("The Quiet Comet", "R. Okafor", 2019),
    LibraryBook.from_string("Maps of Moss; L. Brandt; 2021"),
    LibraryBook.from_dict({"title": "Tides at Noon", "author": "S. Iyer", "year": 2016}),
]
for book in shelf:
    print(book)
=== solution
class LibraryBook:
    def __init__(self, title, author, year):
        self.title = title
        self.author = author
        self.year = year

    @classmethod
    def from_string(cls, text):
        title, author, year = text.split(";")
        return cls(title.strip(), author.strip(), int(year))

    @classmethod
    def from_dict(cls, data):
        return cls(data["title"], data["author"], data["year"])

    def __str__(self):
        return f"{self.title} by {self.author} ({self.year})"


shelf = [
    LibraryBook("The Quiet Comet", "R. Okafor", 2019),
    LibraryBook.from_string("Maps of Moss; L. Brandt; 2021"),
    LibraryBook.from_dict({"title": "Tides at Noon", "author": "S. Iyer", "year": 2016}),
]
for book in shelf:
    print(book)
=== tests
expr | from_string and from_dict are class methods | isinstance(LibraryBook.__dict__["from_string"], classmethod) and isinstance(LibraryBook.__dict__["from_dict"], classmethod)
expr | from_string parses and cleans the text | (lambda b: isinstance(b, LibraryBook) and b.title == "Owl Hours" and b.author == "M. Diaz" and b.year == 2020)(LibraryBook.from_string(" Owl Hours ;M. Diaz;  2020"))
expr | from_dict reads the keys | (lambda b: isinstance(b, LibraryBook) and (b.title, b.author, b.year) == ("Salt Roads", "J. Moreau", 1999))(LibraryBook.from_dict({"year": 1999, "author": "J. Moreau", "title": "Salt Roads"}))
code | Creates the objects with cls() | /return\s+cls\s*\(/
output | Prints the shelf | The Quiet Comet by R. Okafor (2019)\nMaps of Moss by L. Brandt (2021)\nTides at Noon by S. Iyer (2016)
=== quiz
? What is `cls` inside a method marked `@classmethod`?
- The object the method was called on
+ The class itself
- A copy of `__init__`
> A class method receives the class, so `cls(...)` creates a new object of that class.

? What does this print?
```python
class Tent:
    def __init__(self, people):
        self.people = people

    @classmethod
    def for_family(cls):
        return cls(4)

print(Tent.for_family().people)
```
- `None`
- An error, because no argument was passed
+ `4`
> `Tent.for_family()` passes the class as `cls`, and `cls(4)` builds a tent for 4 people.

? Why write `cls(...)` instead of the class name inside an alternative constructor?
+ It keeps working for classes that build on this one later
- It's the only way to run `__init__`
- It's faster
> `cls` is whichever class the method was called on, so the constructor adapts to subclasses.
