---
title: Abstract Base Classes
kind: theory_practice
---
=== theory
Some parent classes exist only to be inherited from. A generic "membership" has no price of its own: only swimming or tennis memberships do. An **abstract base class** (ABC) makes that official, using the `abc` module:

```python
from abc import ABC, abstractmethod


class Membership(ABC):
    def __init__(self, member):
        self.member = member

    @abstractmethod
    def monthly_fee(self):
        pass

    def yearly_fee(self):
        return self.monthly_fee() * 12


class TennisMembership(Membership):
    def monthly_fee(self):
        return 40


print(TennisMembership("Noor").yearly_fee())  # 480
Membership("Noor")  # TypeError
```

Here's what you get:

- A class that inherits from `ABC` and has an `@abstractmethod` **can't be created**. Trying raises a `TypeError`.
- A subclass becomes usable only once it overrides **every** abstract method. Forget one and it can't be created either.
- The ABC can still have normal methods, like `yearly_fee()`, that rely on the abstract ones.

It's a contract: "every membership must have a `monthly_fee()`", checked as soon as someone creates an object, not later when a missing method finally gets called.
=== task
The starter has a `Membership` class and a `SwimMembership` subclass.

1. Make `Membership` an abstract base class: inherit from `ABC` and add an abstract method `monthly_fee(self)` decorated with `@abstractmethod`.
2. Write `ClimbMembership`, a subclass whose `monthly_fee()` returns `45`.
3. Below Ravi's line, print `ClimbMembership("Mei").invoice(4)`.
4. Then try to create `Membership("Zoe")` inside `try`. Catch the `TypeError` and print `Membership is abstract`.

Expected output:

```
Ravi: $90 for 3 months
Mei: $180 for 4 months
Membership is abstract
```
=== hint
`class Membership(ABC):`, then put `@abstractmethod` on the line above `def monthly_fee(self):` with `pass` as its body.
=== starter
from abc import ABC, abstractmethod


class Membership:
    def __init__(self, member):
        self.member = member

    # Add the abstract monthly_fee() method here

    def invoice(self, months):
        return f"{self.member}: ${self.monthly_fee() * months} for {months} months"


class SwimMembership(Membership):
    def monthly_fee(self):
        return 30


# Write ClimbMembership here


print(SwimMembership("Ravi").invoice(3))
# Print Mei's invoice, then try to create Membership("Zoe")

=== solution
from abc import ABC, abstractmethod


class Membership(ABC):
    def __init__(self, member):
        self.member = member

    @abstractmethod
    def monthly_fee(self):
        pass

    def invoice(self, months):
        return f"{self.member}: ${self.monthly_fee() * months} for {months} months"


class SwimMembership(Membership):
    def monthly_fee(self):
        return 30


class ClimbMembership(Membership):
    def monthly_fee(self):
        return 45


print(SwimMembership("Ravi").invoice(3))
print(ClimbMembership("Mei").invoice(4))
try:
    Membership("Zoe")
except TypeError:
    print("Membership is abstract")
=== tests
output | Prints both invoices and the error message | Ravi: $90 for 3 months\nMei: $180 for 4 months\nMembership is abstract
expr | Membership is abstract, with monthly_fee() as its abstract method | __import__("inspect").isabstract(Membership) and "monthly_fee" in Membership.__abstractmethods__
expr | ClimbMembership charges 45 a month | issubclass(ClimbMembership, Membership) and ClimbMembership("Lu").invoice(2) == "Lu: $90 for 2 months"
code | Uses @abstractmethod | /@abstractmethod/
code | Catches the TypeError | /except\s+TypeError/
=== quiz
? `Shape` inherits from `ABC` and has an abstract `area()` method. `Circle(Shape)` defines only `__init__`. What happens on `Circle(2)`?
- It works, and `area()` returns `None`
+ It raises a `TypeError`, because `area()` is still abstract
- It works, and the error appears only when `area()` is called
> A subclass must override every abstract method before it can be created. The check happens at creation time.

? Can an abstract base class contain normal methods with real code?
+ Yes, and they can call the abstract methods that subclasses will fill in
- No, every method in an ABC must be abstract
- Only `__init__` is allowed to have code
> ABCs often mix both: shared behaviour in normal methods, and the parts each subclass must supply marked `@abstractmethod`.

? Which line makes `Instrument` an abstract base class?
- `class Instrument(abstractmethod):`
- `class Instrument(abc):`
+ `class Instrument(ABC):`
> Inherit from `ABC` (imported from the `abc` module), then mark the required methods with `@abstractmethod`.
