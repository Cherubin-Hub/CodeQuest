---
title: Overriding Methods
kind: theory_practice
---
=== theory
A subclass can **override** a method: it defines a method with the same name, and its version wins for objects of that subclass. The parent class is left unchanged.

The neat part: when a parent method calls `self.something()`, Python looks `something` up on the actual object. So overriding one small method can change how a bigger inherited method behaves.

```python
class Sensor:
    def __init__(self, place):
        self.place = place

    def unit(self):
        return "units"

    def report(self, value):
        return f"{self.place}: {value} {self.unit()}"


class RainGauge(Sensor):
    def unit(self):
        return "mm"


print(Sensor("Roof").report(3))
print(RainGauge("Field").report(12))
```

Output:

```
Roof: 3 units
Field: 12 mm
```

`RainGauge` only replaced `unit()`, yet its `report()` now says `mm`. Override when a subclass should behave **differently**. When it should do the same thing plus a little more, extend with `super()` instead.
=== task
The `ArcadeGame` class charges `1.0` per play, and its `receipt()` uses `self.price()`.

1. Write `PinballGame`, a subclass of `ArcadeGame` that overrides `price()` to return `1.5`.
2. Write `RetroGame`, a subclass of `ArcadeGame` that overrides `price()` to return `0.5`.
3. Don't override `receipt()`: the inherited one should pick up the new prices.
4. Print the receipts of `PinballGame("Lava Flip", 3)` and `RetroGame("Pixel Frog", 5)` below the line that's already there.

Expected output:

```
Space Dash: 4 plays, $4.00
Lava Flip: 3 plays, $4.50
Pixel Frog: 5 plays, $2.50
```
=== hint
Each subclass needs just one method: `def price(self):` with a `return`.
=== starter
class ArcadeGame:
    def __init__(self, title, plays):
        self.title = title
        self.plays = plays

    def price(self):
        return 1.0

    def receipt(self):
        total = self.price() * self.plays
        return f"{self.title}: {self.plays} plays, ${total:.2f}"


# Write PinballGame and RetroGame here


print(ArcadeGame("Space Dash", 4).receipt())
# Print the pinball and retro receipts

=== solution
class ArcadeGame:
    def __init__(self, title, plays):
        self.title = title
        self.plays = plays

    def price(self):
        return 1.0

    def receipt(self):
        total = self.price() * self.plays
        return f"{self.title}: {self.plays} plays, ${total:.2f}"


class PinballGame(ArcadeGame):
    def price(self):
        return 1.5


class RetroGame(ArcadeGame):
    def price(self):
        return 0.5


print(ArcadeGame("Space Dash", 4).receipt())
print(PinballGame("Lava Flip", 3).receipt())
print(RetroGame("Pixel Frog", 5).receipt())
=== tests
output | Prints the three receipts | Space Dash: 4 plays, $4.00\nLava Flip: 3 plays, $4.50\nPixel Frog: 5 plays, $2.50
expr | PinballGame charges 1.5 per play | issubclass(PinballGame, ArcadeGame) and PinballGame("Ball Blast", 2).receipt() == "Ball Blast: 2 plays, $3.00"
expr | RetroGame charges 0.5 per play | issubclass(RetroGame, ArcadeGame) and RetroGame("Tiny Tanks", 7).receipt() == "Tiny Tanks: 7 plays, $3.50"
expr | receipt() is inherited, and the parent is unchanged | "receipt" not in PinballGame.__dict__ and "receipt" not in RetroGame.__dict__ and ArcadeGame("Maze", 2).price() == 1.0
code | Overrides price() | /def\s+price\s*\(\s*self\s*\)/
=== quiz
? What does this print?
```python
class Plant:
    def water_needs(self):
        return "weekly"

    def card(self):
        return f"Water {self.water_needs()}"


class Cactus(Plant):
    def water_needs(self):
        return "monthly"


print(Cactus().card())
```
- `Water weekly`
+ `Water monthly`
- An error, because `Cactus` has no `card()` method
> `card()` is inherited, but `self.water_needs()` is looked up on the actual object, a `Cactus`, so the override is used.

? A subclass overrides `report()`. What happens to the parent class's `report()`?
- It is deleted
+ It stays the same for parent objects and other subclasses
- It now runs the subclass's version too
> Overriding only affects the subclass (and its own subclasses). The parent's method is untouched.

? Your subclass should do everything the parent method does, then add one extra line. What's the best approach?
- Copy the parent's code into the subclass and add the line
+ Override the method and call `super()` inside it before adding the line
- Rename the parent's method
> Calling `super()` reuses the parent's work without copying it, so a later fix in the parent reaches the subclass too.
