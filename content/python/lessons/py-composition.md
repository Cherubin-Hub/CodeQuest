---
title: Composition: Has-a vs Is-a
kind: theory_practice
---
=== theory
Inheritance says one class **is a** kind of another: a `Dog` is an `Animal`. But many relationships are **has a**: an arcade cabinet *has a* scoreboard, it isn't one. For those, give the object another object as an attribute. This is called **composition**.

```python
class ScoreBoard:
    def __init__(self):
        self.scores = []

    def add(self, score):
        self.scores.append(score)


class Cabinet:
    def __init__(self, game, board):
        self.game = game
        self.board = board          # a Cabinet HAS A ScoreBoard

    def play(self, score):
        self.board.add(score)       # hand the work to the part
        return f"{self.game}: {len(self.board.scores)} plays"


cab = Cabinet("Comet Run", ScoreBoard())
print(cab.play(420))
```

```
Comet Run: 1 plays
```

The cabinet **delegates** to its scoreboard instead of doing the scorekeeping itself. Each class stays small, and you can swap parts: pass in a different board and the cabinet doesn't care. A good rule of thumb: reach for composition first, and use inheritance only when "is a" really fits.
=== task
A Mars rover **has a** battery. The `Battery` class is written for you: `drain(amount)` uses up charge and returns `True`, or returns `False` (and changes nothing) if there isn't enough, and `percent()` gives the charge left as a whole percentage.

Write a class `Rover` that uses composition (don't inherit from `Battery`):

1. `__init__(self, name, battery)` stores `name` and the `battery` object it's given.
2. `drive(self, km)` drains `km * 5` from the battery. If that works, return `<name> drove <km> km`. Otherwise return `<name> is too low to drive <km> km`.
3. `status(self)` returns `<name>: battery <percent>%`.

Then run this program:

```python
rover = Rover("Dusty", Battery(100))
print(rover.drive(8))
print(rover.drive(15))
print(rover.status())
```

Expected output:

```
Dusty drove 8 km
Dusty is too low to drive 15 km
Dusty: battery 60%
```
=== hint
Keep the battery as `self.battery`, then call `self.battery.drain(km * 5)` inside an `if`, and `self.battery.percent()` in `status()`.
=== starter
class Battery:
    def __init__(self, capacity):
        self.capacity = capacity
        self.level = capacity

    def drain(self, amount):
        if amount > self.level:
            return False
        self.level -= amount
        return True

    def percent(self):
        return round(self.level / self.capacity * 100)


# Write the Rover class here


# Then run the program from the task
=== solution
class Battery:
    def __init__(self, capacity):
        self.capacity = capacity
        self.level = capacity

    def drain(self, amount):
        if amount > self.level:
            return False
        self.level -= amount
        return True

    def percent(self):
        return round(self.level / self.capacity * 100)


class Rover:
    def __init__(self, name, battery):
        self.name = name
        self.battery = battery

    def drive(self, km):
        if self.battery.drain(km * 5):
            return f"{self.name} drove {km} km"
        return f"{self.name} is too low to drive {km} km"

    def status(self):
        return f"{self.name}: battery {self.battery.percent()}%"


rover = Rover("Dusty", Battery(100))
print(rover.drive(8))
print(rover.drive(15))
print(rover.status())
=== tests
output | Prints the rover's trip | Dusty drove 8 km\nDusty is too low to drive 15 km\nDusty: battery 60%
expr | drive() and status() work for a new rover | (lambda r: r.drive(2) == "Zip drove 2 km" and r.status() == "Zip: battery 80%")(Rover("Zip", Battery(50)))
expr | The rover drains the battery it was given | (lambda b: Rover("Ace", b).drive(4) and b.level == 30)(Battery(50))
expr | A failed drive leaves the battery unchanged | (lambda b: Rover("Bo", b).drive(30) == "Bo is too low to drive 30 km" and b.level == 20)(Battery(20))
nocode | Rover doesn't inherit from Battery | /class\s+Rover\s*\(\s*Battery/
=== quiz
? Which relationship is best modelled with **composition**?
- A `Cactus` is a kind of `Plant`
+ A `Bakery` has an `Oven`
- A `CheeseCake` is a kind of `Cake`
> "Has a" points to composition: the bakery keeps an oven object as an attribute. The other two are "is a" relationships.

? What does this print?
```python
class Bell:
    def ring(self):
        return "ding"

class Bike:
    def __init__(self):
        self.bell = Bell()

    def warn(self):
        return self.bell.ring() * 2

print(Bike().warn())
```
- `ding`
+ `dingding`
- An `AttributeError`, because `Bike` has no `ring()` method
> `warn()` delegates to the bike's own `Bell` object and repeats its answer twice.

? What does **delegating** mean here?
- Copying the part's methods into the outer class
+ The outer object asks the object it holds to do part of the work
- Making the outer class a subclass of the part
> With composition, the outer object calls methods on the parts it holds, such as `self.board.add(score)`.
