---
title: Mastery Challenge
kind: mastery
---
=== theory
The city museum wants one report for all of its exhibits, and each kind of exhibit prices tickets differently. Time to use the whole chapter: an abstract base class, subclasses that extend the parent with `super()`, overridden methods, and one polymorphic loop that doesn't care which kind of exhibit it's holding.
=== task
1. Write an abstract class `Exhibit(ABC)`:
   - `__init__(self, title, visitors)` stores both values.
   - An abstract method `ticket_price(self)`.
   - `revenue(self)` returns `visitors * ticket_price()`.
   - `__str__(self)` returns `"<title>: <visitors> visitors, $<revenue>"`, with the revenue to 2 decimal places.
2. `Gallery(Exhibit)`: `ticket_price()` returns `8.0`.
3. `Planetarium(Exhibit)`: `__init__(self, title, visitors, shows)` calls `super().__init__()` and stores `shows`. `ticket_price()` returns `12.0`. `__str__()` returns the parent's text followed by `" (<shows> shows)"`.
4. `TouringExhibit(Gallery)`: `ticket_price()` returns the `Gallery` price plus `4` (use `super()`).
5. `museum_report(exhibits)`: prints each exhibit (its `__str__`), then `Galleries: <n>`, counting galleries **including** touring exhibits, then `Total: $<total>` to 2 decimal places. It **returns** the total revenue.
6. Call `museum_report()` with this list:

```python
[Gallery("Ocean Light", 120), Planetarium("Starfall", 75, 3), TouringExhibit("Ancient Toys", 50)]
```

Expected output:

```
Ocean Light: 120 visitors, $960.00
Starfall: 75 visitors, $900.00 (3 shows)
Ancient Toys: 50 visitors, $600.00
Galleries: 2
Total: $2460.00
```
=== hint
`print(exhibit)` uses `__str__`, and each subclass's `ticket_price()` feeds the shared `revenue()`. Count galleries with `isinstance(exhibit, Gallery)`.
=== starter
from abc import ABC, abstractmethod

# Write Exhibit, Gallery, Planetarium and TouringExhibit here


# Write museum_report(exhibits) here


# Call museum_report() with the list from the task

=== solution
from abc import ABC, abstractmethod


class Exhibit(ABC):
    def __init__(self, title, visitors):
        self.title = title
        self.visitors = visitors

    @abstractmethod
    def ticket_price(self):
        pass

    def revenue(self):
        return self.visitors * self.ticket_price()

    def __str__(self):
        return f"{self.title}: {self.visitors} visitors, ${self.revenue():.2f}"


class Gallery(Exhibit):
    def ticket_price(self):
        return 8.0


class Planetarium(Exhibit):
    def __init__(self, title, visitors, shows):
        super().__init__(title, visitors)
        self.shows = shows

    def ticket_price(self):
        return 12.0

    def __str__(self):
        return super().__str__() + f" ({self.shows} shows)"


class TouringExhibit(Gallery):
    def ticket_price(self):
        return super().ticket_price() + 4


def museum_report(exhibits):
    total = 0
    galleries = 0
    for exhibit in exhibits:
        print(exhibit)
        total += exhibit.revenue()
        if isinstance(exhibit, Gallery):
            galleries += 1
    print(f"Galleries: {galleries}")
    print(f"Total: ${total:.2f}")
    return total


museum_report([
    Gallery("Ocean Light", 120),
    Planetarium("Starfall", 75, 3),
    TouringExhibit("Ancient Toys", 50),
])
=== tests
output | Prints the museum report | Ocean Light: 120 visitors, $960.00\nStarfall: 75 visitors, $900.00 (3 shows)\nAncient Toys: 50 visitors, $600.00\nGalleries: 2\nTotal: $2460.00
expr | Exhibit is an abstract base class | __import__("inspect").isabstract(Exhibit) and "ticket_price" in Exhibit.__abstractmethods__
expr | Planetarium extends the parent's __str__ | str(Planetarium("Moonwalk", 10, 2)) == "Moonwalk: 10 visitors, $120.00 (2 shows)" and Planetarium("Moonwalk", 10, 2).shows == 2
expr | TouringExhibit is a Gallery that costs 4 more | isinstance(TouringExhibit("Kites", 1), Gallery) and TouringExhibit("Kites", 1).ticket_price() == 12.0 and str(Gallery("Maps", 3)) == "Maps: 3 visitors, $24.00"
expr | museum_report() returns the total revenue | museum_report([Gallery("A", 1), Planetarium("B", 1, 1), TouringExhibit("C", 2)]) == 44.0
code | Uses super() | /super\(\s*\)\./
