---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to model a real system! A bakery's orders move through stages: new, baking, ready, collected. An **enum** keeps those stages exact, **frozen dataclasses** make each item a safe little record, and a regular dataclass with methods and validation holds the order together. Use `field(default_factory=...)`, `__post_init__` and what you know about enums to make the order system impossible to misuse.
=== task
Write:

1. An enum `Status` with members `NEW = "new"`, `BAKING = "baking"`, `READY = "ready"` and `COLLECTED = "collected"`, in that order.
2. A **frozen** dataclass `Item` with fields `name` (str), `price` (float) and `qty` (int, default `1`).
3. A dataclass `Order` with fields `number` (int), `customer` (str), `items` (a new empty list per order) and `status` (default `Status.NEW`), plus:
   - `__post_init__`: raise `ValueError("order number must be positive")` if `number` is less than 1.
   - `add(item)`: append the item. If the status isn't `NEW`, raise `ValueError("can only add items to a NEW order")` instead.
   - `total()`: the sum of `price * qty` over all items, rounded to 2 decimals.
   - `advance()`: move `status` to the next stage. If it's already `COLLECTED`, raise `ValueError("order <number> is already collected")`, e.g. `order 101 is already collected`.

Keep the given lines at the bottom. Expected output:

```
19.5
baking
Error: can only add items to a NEW order
COLLECTED
Error: order 101 is already collected
Item(name='Sourdough', price=6.5, qty=1)
```
=== hint
For `advance()`, make `stages = list(Status)`, find the current position with `stages.index(self.status)`, and step to the next one.
=== starter
from dataclasses import dataclass, field
from enum import Enum

# Your code here: Status, Item and Order


order = Order(101, "Priya")
order.add(Item("Sourdough", 6.5))
order.add(Item("Cinnamon bun", 3.25, 4))
print(order.total())
order.advance()
print(order.status.value)
try:
    order.add(Item("Bagel", 2.0))
except ValueError as e:
    print("Error:", e)
order.advance()
order.advance()
print(order.status.name)
try:
    order.advance()
except ValueError as e:
    print("Error:", e)
print(order.items[0])
=== solution
from dataclasses import dataclass, field
from enum import Enum


class Status(Enum):
    NEW = "new"
    BAKING = "baking"
    READY = "ready"
    COLLECTED = "collected"


@dataclass(frozen=True)
class Item:
    name: str
    price: float
    qty: int = 1


@dataclass
class Order:
    number: int
    customer: str
    items: list = field(default_factory=list)
    status: Status = Status.NEW

    def __post_init__(self):
        if self.number < 1:
            raise ValueError("order number must be positive")

    def add(self, item):
        if self.status is not Status.NEW:
            raise ValueError("can only add items to a NEW order")
        self.items.append(item)

    def total(self):
        return round(sum(item.price * item.qty for item in self.items), 2)

    def advance(self):
        if self.status is Status.COLLECTED:
            raise ValueError(f"order {self.number} is already collected")
        stages = list(Status)
        self.status = stages[stages.index(self.status) + 1]


order = Order(101, "Priya")
order.add(Item("Sourdough", 6.5))
order.add(Item("Cinnamon bun", 3.25, 4))
print(order.total())
order.advance()
print(order.status.value)
try:
    order.add(Item("Bagel", 2.0))
except ValueError as e:
    print("Error:", e)
order.advance()
order.advance()
print(order.status.name)
try:
    order.advance()
except ValueError as e:
    print("Error:", e)
print(order.items[0])
=== tests
expr | Status has the four stages in order | issubclass(Status, __import__("enum").Enum) and [(s.name, s.value) for s in Status] == [("NEW", "new"), ("BAKING", "baking"), ("READY", "ready"), ("COLLECTED", "collected")]
expr | Item is frozen with qty 1 by default | Item.__dataclass_params__.frozen and Item("Pie", 4.0) == Item("Pie", 4.0, 1) and len({Item("Pie", 4.0), Item("Pie", 4.0)}) == 1
expr | New orders start NEW with their own empty list | (lambda a, b: (a.items.append(1), b.items == [] and b.status is Status.NEW)[-1])(Order(1, "a"), Order(2, "b")) and __import__("unittest").TestCase().assertRaises(ValueError, Order, 0, "x") is None
expr | add() and total() work | (lambda o: (o.add(Item("Tart", 2.5, 2)), o.add(Item("Roll", 1.25)), o.total() == 6.25 and len(o.items) == 2)[-1])(Order(5, "z"))
expr | advance() walks the stages, blocks late items and stops at COLLECTED | (lambda o, t: (o.advance(), o.advance(), o.status is Status.READY and t.assertRaises(ValueError, o.add, Item("x", 1.0)) is None and o.items == [] and (o.advance(), o.status is Status.COLLECTED)[-1] and t.assertRaises(ValueError, o.advance) is None and o.status is Status.COLLECTED)[-1])(Order(6, "q"), __import__("unittest").TestCase())
output | Prints the order's journey | 19.5\nbaking\nError: can only add items to a NEW order\nCOLLECTED\nError: order 101 is already collected\nItem(name='Sourdough', price=6.5, qty=1)
