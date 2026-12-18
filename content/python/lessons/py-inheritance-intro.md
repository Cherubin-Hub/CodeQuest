---
title: Subclasses and Inheritance
kind: theory_practice
---
=== theory
Sometimes a new class is a more specific version of one you already have. Instead of copying its code, you can **inherit** it. Put the parent class in brackets after the new class name:

```python
class Module:
    def __init__(self, name):
        self.name = name

    def status(self):
        return f"{self.name}: online"


class Greenhouse(Module):
    def water(self):
        return f"{self.name}: sprinklers on"


dome = Greenhouse("Dome 2")
print(dome.status())
print(dome.water())
```

Output:

```
Dome 2: online
Dome 2: sprinklers on
```

`Greenhouse` is a **subclass** (or child) of `Module`, the **parent**. It never defines `__init__` or `status()`, yet it has both. When Python looks up a method on `dome`, it checks `Greenhouse` first, then `Module`.

Inheritance only flows downwards: a plain `Module` has no `water()` method. A subclass whose body is just `pass` is a valid class too, with everything inherited and nothing added.
=== task
The `LibraryItem` class is ready for you.

1. Write a subclass `AudioBook` of `LibraryItem`. Don't give it an `__init__` or a `due_note()`: it inherits those. Add one method, `listen()`, that returns `"Now playing <title>"`.
2. Write a subclass `Magazine` of `LibraryItem` whose body is just `pass`.
3. Create `story = AudioBook("Moon Garden", 14)` and `mag = Magazine("Star Weekly", 7)`.
4. Print `story.due_note()`, then `story.listen()`, then `mag.due_note()`.

Expected output:

```
Moon Garden is due in 14 days
Now playing Moon Garden
Star Weekly is due in 7 days
```
=== hint
Start with `class AudioBook(LibraryItem):`. Inside `listen()`, `self.title` already exists, thanks to the parent's `__init__`.
=== starter
class LibraryItem:
    def __init__(self, title, days):
        self.title = title
        self.days = days

    def due_note(self):
        return f"{self.title} is due in {self.days} days"


# Write AudioBook and Magazine here


# Create story and mag, then print the three lines

=== solution
class LibraryItem:
    def __init__(self, title, days):
        self.title = title
        self.days = days

    def due_note(self):
        return f"{self.title} is due in {self.days} days"


class AudioBook(LibraryItem):
    def listen(self):
        return f"Now playing {self.title}"


class Magazine(LibraryItem):
    pass


story = AudioBook("Moon Garden", 14)
mag = Magazine("Star Weekly", 7)
print(story.due_note())
print(story.listen())
print(mag.due_note())
=== tests
output | Prints the three lines | Moon Garden is due in 14 days\nNow playing Moon Garden\nStar Weekly is due in 7 days
expr | AudioBook inherits from LibraryItem and has listen() | AudioBook.__bases__ == (LibraryItem,) and AudioBook("Tide Song", 3).listen() == "Now playing Tide Song"
expr | AudioBook reuses the parent's __init__ and due_note() | "__init__" not in AudioBook.__dict__ and "due_note" not in AudioBook.__dict__ and AudioBook("Tide Song", 3).due_note() == "Tide Song is due in 3 days"
expr | Magazine inherits from LibraryItem | Magazine.__bases__ == (LibraryItem,) and Magazine("Comet News", 2).due_note() == "Comet News is due in 2 days"
code | Declares the subclass with brackets | /class\s+AudioBook\s*\(\s*LibraryItem\s*\)\s*:/
=== quiz
? What does this print?
```python
class Lamp:
    def __init__(self, room):
        self.room = room

    def glow(self):
        return f"{self.room} is bright"


class DeskLamp(Lamp):
    pass


print(DeskLamp("Study").glow())
```
- An error, because `DeskLamp` has no `glow()` method
+ `Study is bright`
- `None`
> `DeskLamp` inherits both `__init__` and `glow()` from `Lamp`, so the call works.

? In `class Rover(Vehicle):`, which class is the parent?
- `Rover`
+ `Vehicle`
- Both are parents of each other
> The class named in the brackets is the parent. `Rover` is the subclass that inherits from it.

? `Greenhouse(Module)` adds a `water()` method. What happens when you call `Module("Hub").water()`?
- It prints the sprinkler message
- It returns `None`
+ It raises an `AttributeError`
> Methods are inherited downwards only. The parent `Module` knows nothing about its subclass's extra method.
