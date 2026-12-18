---
title: Polymorphism and Duck Typing
kind: theory_practice
---
=== theory
**Polymorphism** means "many shapes": different objects answer the same method call in their own way. Your loop doesn't need to know what each object is. It just calls the method.

```python
class Band:
    def soundcheck(self):
        return "Drums, bass, guitar: ready!"


class DJ:
    def soundcheck(self):
        return "Decks synced!"


class Choir:
    def soundcheck(self):
        return "La la la!"


for act in [Band(), DJ(), Choir()]:
    print(act.soundcheck())
```

Output:

```
Drums, bass, guitar: ready!
Decks synced!
La la la!
```

These three classes don't even share a parent. Python only cares that each object **has** a `soundcheck()` method. This is called **duck typing**: if it walks like a duck and quacks like a duck, treat it as a duck.

Compare that with a chain of `if isinstance(act, Band): ... elif isinstance(act, DJ): ...`. With polymorphism, adding a new kind of act means writing one new class, and the loop never changes.
=== task
The `FruitStall` and `BakeryStall` classes are ready. Both have a `sign()` and a `takings()` method.

1. Write a class `FlowerCart` that does **not** inherit from `Stall`. Its `__init__(self, bunches)` stores `self.bunches`. `sign()` returns `"Flower cart: <bunches> bunches"` and `takings()` returns `bunches * 6`.
2. Write `open_market(stalls)`: it loops over the stalls, prints each stall's `sign()`, and returns the total of all their `takings()`. Don't check types: just call the methods.
3. Build `market = [FruitStall("Ada", 5), BakeryStall("Ben", 20), FlowerCart(8)]`, call `total = open_market(market)`, then print `Total takings: $<total>`.

Expected output:

```
Ada's fruit: 5 crates
Ben's bread: 20 loaves
Flower cart: 8 bunches
Total takings: $188
```
=== hint
In `open_market()`, keep a running `total`, and inside the loop do `print(stall.sign())` and `total += stall.takings()`.
=== starter
class Stall:
    def __init__(self, owner):
        self.owner = owner


class FruitStall(Stall):
    def __init__(self, owner, crates):
        super().__init__(owner)
        self.crates = crates

    def sign(self):
        return f"{self.owner}'s fruit: {self.crates} crates"

    def takings(self):
        return self.crates * 12


class BakeryStall(Stall):
    def __init__(self, owner, loaves):
        super().__init__(owner)
        self.loaves = loaves

    def sign(self):
        return f"{self.owner}'s bread: {self.loaves} loaves"

    def takings(self):
        return self.loaves * 4


# Write FlowerCart here


def open_market(stalls):
    pass  # Your code here


# Build the market, open it and print the total

=== solution
class Stall:
    def __init__(self, owner):
        self.owner = owner


class FruitStall(Stall):
    def __init__(self, owner, crates):
        super().__init__(owner)
        self.crates = crates

    def sign(self):
        return f"{self.owner}'s fruit: {self.crates} crates"

    def takings(self):
        return self.crates * 12


class BakeryStall(Stall):
    def __init__(self, owner, loaves):
        super().__init__(owner)
        self.loaves = loaves

    def sign(self):
        return f"{self.owner}'s bread: {self.loaves} loaves"

    def takings(self):
        return self.loaves * 4


class FlowerCart:
    def __init__(self, bunches):
        self.bunches = bunches

    def sign(self):
        return f"Flower cart: {self.bunches} bunches"

    def takings(self):
        return self.bunches * 6


def open_market(stalls):
    total = 0
    for stall in stalls:
        print(stall.sign())
        total += stall.takings()
    return total


market = [FruitStall("Ada", 5), BakeryStall("Ben", 20), FlowerCart(8)]
total = open_market(market)
print(f"Total takings: ${total}")
=== tests
output | Prints the signs and the total | Ada's fruit: 5 crates\nBen's bread: 20 loaves\nFlower cart: 8 bunches\nTotal takings: $188
expr | FlowerCart works without inheriting from Stall | FlowerCart.__bases__ == (object,) and FlowerCart(3).sign() == "Flower cart: 3 bunches" and FlowerCart(3).takings() == 18
expr | open_market() returns the total takings | open_market([FlowerCart(1), BakeryStall("Cy", 2)]) == 14 and open_market([]) == 0
nocode | No type checks needed | /isinstance\s*\(|\btype\s*\(/
=== quiz
? What does this print?
```python
class Kite:
    def launch(self):
        return "up"


class Rocket:
    def launch(self):
        return "boom"


for thing in [Rocket(), Kite()]:
    print(thing.launch(), end=" ")
```
- An error, because `Kite` and `Rocket` share no parent class
+ `boom up`
- `up boom`
> Duck typing: each object just needs a `launch()` method. The loop goes in list order, `Rocket` first.

? What is **polymorphism**?
- One class with many `__init__` methods
+ Different objects answering the same method call in their own way
- Converting an object from one class into another
> The caller writes one method call, and each object's own class decides what happens.

? You add a new `Juggler` class with a `soundcheck()` method to a festival app. What else must change in a loop that calls `act.soundcheck()` on every act?
+ Nothing: the loop already works with any object that has `soundcheck()`
- Add an `elif isinstance(act, Juggler):` branch
- Make `Juggler` inherit from every other act class
> That's the payoff of polymorphism: new kinds of objects slot into existing code without edits.
