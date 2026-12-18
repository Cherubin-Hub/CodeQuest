---
title: Class Attributes
kind: theory_practice
---
=== theory
Attributes set on `self` belong to one object. A **class attribute** is written directly in the class body, and it is **shared** by every object of that class. It's perfect for constants and for counters that track all objects.

```python
class Wristband:
    festival = "Sunwave"
    issued = 0

    def __init__(self, guest):
        self.guest = guest
        Wristband.issued += 1
        self.number = Wristband.issued

a = Wristband("Noor")
b = Wristband("Theo")
print(b.number, b.festival, Wristband.issued)
```

```
2 Sunwave 2
```

Reading `b.festival` works because Python looks on the object first, then on its class.

Be careful when **changing** a shared value. Always write through the class name: `Wristband.issued += 1`. Writing `self.issued += 1` would read the shared value, then create a new attribute on that one object only, and the real counter would never move.

Changing a class attribute through the class changes it for everyone:

```python
Wristband.festival = "Moonwave"
print(a.festival, b.festival)   # Moonwave Moonwave
```
=== task
Create a class `Ticket` for a museum with three class attributes: `museum = "Star Hall Museum"`, `price = 12` and `sold = 0`.

- `__init__(self, visitor)` stores `visitor`, adds 1 to `Ticket.sold`, and stores the new count as `self.number`.
- `describe(self)` returns `"#<number> <visitor> - <museum> - $<price>"`.

The program at the bottom creates three tickets, raises the price and prints:

```
#1 Ana - Star Hall Museum - $12
#2 Ben - Star Hall Museum - $12
#3 Cleo - Star Hall Museum - $12
Tickets sold: 3
#1 Ana - Star Hall Museum - $15
```
=== hint
Update the counter with `Ticket.sold += 1`, not `self.sold += 1`. In `describe`, `self.price` finds the class attribute.
=== starter
class Ticket:
    # Add the class attributes here

    def __init__(self, visitor):
        self.visitor = visitor
        # Count the ticket and store its number

    def describe(self):
        # Your code here
        pass


ana = Ticket("Ana")
ben = Ticket("Ben")
cleo = Ticket("Cleo")
for ticket in [ana, ben, cleo]:
    print(ticket.describe())
print(f"Tickets sold: {Ticket.sold}")

Ticket.price = 15
print(ana.describe())
=== solution
class Ticket:
    museum = "Star Hall Museum"
    price = 12
    sold = 0

    def __init__(self, visitor):
        self.visitor = visitor
        Ticket.sold += 1
        self.number = Ticket.sold

    def describe(self):
        return f"#{self.number} {self.visitor} - {self.museum} - ${self.price}"


ana = Ticket("Ana")
ben = Ticket("Ben")
cleo = Ticket("Cleo")
for ticket in [ana, ben, cleo]:
    print(ticket.describe())
print(f"Tickets sold: {Ticket.sold}")

Ticket.price = 15
print(ana.describe())
=== tests
expr | museum and price are class attributes | Ticket.museum == "Star Hall Museum" and "museum" not in vars(Ticket("Ida")) and "price" not in vars(Ticket("Ida"))
expr | Each new ticket increases the shared counter | (lambda before: Ticket("Kai").number == before + 1 and Ticket.sold == before + 1)(Ticket.sold)
expr | The counter is not copied onto each ticket | "sold" not in vars(Ticket("Lou"))
code | Updates the counter through the class | /Ticket\.sold\s*\+=\s*1/
output | Prints the ticket log | #1 Ana - Star Hall Museum - $12\n#2 Ben - Star Hall Museum - $12\n#3 Cleo - Star Hall Museum - $12\nTickets sold: 3\n#1 Ana - Star Hall Museum - $15
=== quiz
? What does this print?
```python
class Club:
    members = 0

    def __init__(self):
        Club.members += 1

Club()
Club()
Club()
print(Club.members)
```
- `0`
- `1`
+ `3`
> `members` is shared by the class, and every `__init__` adds 1 to that one value.

? A class has `count = 0`, and `__init__` runs `self.count += 1`. What happens to the class's `count`?
- It goes up by 1 for each object
+ It stays `0`, because each object gets its own new `count`
- Python raises an error
> `self.count += 1` reads the shared `0` and then stores `1` on that one object. Update shared values through the class name.

? When is a class attribute the right choice?
- For a value that is different for every object, like a name
+ For a value every object shares, like a constant or a running total
- Whenever the value is a number
> Per-object data goes on `self`. Shared constants and counters go on the class.
