---
title: Checking Types with isinstance()
kind: theory_practice
---
=== theory
`isinstance(obj, SomeClass)` asks: "is this object a `SomeClass`, or a subclass of it?" That second part matters. A subclass object **is** also a parent object.

```python
class Ticket:
    pass

class VipTicket(Ticket):
    pass

entry = VipTicket()
print(isinstance(entry, VipTicket))   # True
print(isinstance(entry, Ticket))      # True: a VIP ticket is a ticket
print(type(entry) == Ticket)          # False: exact type only
print(isinstance(entry, (int, Ticket)))  # True: any of these classes
print(issubclass(VipTicket, Ticket))  # True: compares classes
```

| Check | Asks |
|---|---|
| `isinstance(obj, C)` | is `obj` a `C` or a subclass? |
| `isinstance(obj, (A, B))` | is it any of these? |
| `issubclass(Child, Parent)` | does one class inherit from the other? |
| `type(obj) == C` | is it exactly `C`, ignoring subclasses? |

Prefer `isinstance()`: comparing with `type()` breaks as soon as someone adds a subclass. Even better, when every class has the method you need, just call it. That's coming up next.
=== task
The aquarium's classes and its `tank` list are ready. Note that `Shark` is a subclass of `Fish`.

1. Write `count_fish(creatures)` that returns how many items in the list are fish. Sharks count as fish. Use `isinstance()`.
2. Write `needs_own_tank(creature)` that returns `True` if the creature is a `Shark` or a `Jellyfish`, else `False`. Use a single `isinstance()` call with a tuple.
3. Print `Fish: <count>` for `tank`.
4. Loop over `tank` and, for each creature that needs its own tank, print `<name> needs its own tank`.
5. Finally print `issubclass(Shark, Creature)`.

Expected output:

```
Fish: 3
Fin needs its own tank
Glow needs its own tank
True
```
=== hint
`isinstance(creature, (Shark, Jellyfish))` checks both classes at once, and it already returns `True` or `False`.
=== starter
class Creature:
    def __init__(self, name):
        self.name = name


class Fish(Creature):
    pass


class Shark(Fish):
    pass


class Jellyfish(Creature):
    pass


tank = [Fish("Bubbles"), Shark("Fin"), Jellyfish("Glow"), Fish("Coral")]

# Your code here

=== solution
class Creature:
    def __init__(self, name):
        self.name = name


class Fish(Creature):
    pass


class Shark(Fish):
    pass


class Jellyfish(Creature):
    pass


tank = [Fish("Bubbles"), Shark("Fin"), Jellyfish("Glow"), Fish("Coral")]


def count_fish(creatures):
    count = 0
    for creature in creatures:
        if isinstance(creature, Fish):
            count += 1
    return count


def needs_own_tank(creature):
    return isinstance(creature, (Shark, Jellyfish))


print(f"Fish: {count_fish(tank)}")
for creature in tank:
    if needs_own_tank(creature):
        print(f"{creature.name} needs its own tank")
print(issubclass(Shark, Creature))
=== tests
output | Prints the aquarium check | Fish: 3\nFin needs its own tank\nGlow needs its own tank\nTrue
expr | count_fish() counts sharks as fish | count_fish([Shark("Jaws Jr"), Jellyfish("Blink"), Creature("Snail"), Fish("Dot")]) == 2 and count_fish([]) == 0
expr | needs_own_tank() checks for Shark or Jellyfish | needs_own_tank(Shark("S")) is True and needs_own_tank(Jellyfish("J")) is True and needs_own_tank(Fish("F")) is False and needs_own_tank(Creature("C")) is False
code | Uses isinstance() with a tuple | /isinstance\s*\(\s*\w+\s*,\s*\(/
nocode | Doesn't compare with type() | /\btype\s*\(/
=== quiz
? What does this print?
```python
class Tool:
    pass

class Hammer(Tool):
    pass

h = Hammer()
print(isinstance(h, Tool), type(h) == Tool)
```
- `True True`
+ `True False`
- `False False`
> `isinstance()` accepts subclasses, so a `Hammer` counts as a `Tool`. `type(h)` is exactly `Hammer`, so the `==` check is `False`.

? Which call checks whether one **class** inherits from another?
- `isinstance(Hammer, Tool)`
+ `issubclass(Hammer, Tool)`
- `type(Hammer) == Tool`
> `issubclass()` compares two classes. `isinstance()` expects an object as its first argument.

? Why is `isinstance(x, Ticket)` usually better than `type(x) == Ticket`?
- It runs faster
+ It still works for subclasses such as `VipTicket`
- It also converts `x` into a `Ticket`
> A subclass object should be treated as its parent too. `type() ==` only matches the exact class and quietly misses subclasses.
