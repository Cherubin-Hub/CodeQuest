---
title: Mastery Challenge
kind: mastery
---
=== theory
The music festival's ticket office keeps inventing new pricing rules. Let's build a system where adding a rule never means editing old code.

One new trick: a decorator doesn't have to wrap anything. It can simply **register** the function in a list and return it unchanged:

```python
CHECKS = []

def check(func):
    CHECKS.append(func)
    return func
```

Combine that with dataclasses and the strategy pattern, and you have a plug-in system!
=== task
The `Order` dataclass is in the starter: `tickets`, `day` (like `"Sat"`) and `member` (default `False`).

1. Write a decorator `pricing_rule(func)` that appends `func` to the `RULES` list and returns `func` unchanged.
2. Write three rules, each decorated with `@pricing_rule`, in this order. Each takes `(order, total)` and returns the new total:
   - `group_discount`: 10% off (`total * 0.9`) when `order.tickets` is 5 or more.
   - `member_discount`: `5` off when `order.member` is `True`.
   - `weekend_fee`: adds `2` per ticket when `order.day` is `"Sat"` or `"Sun"`.
   - Otherwise each rule returns `total` unchanged.
3. Write a class `Checkout`:
   - `__init__(self, base_price, rules)` stores the ticket price and a list of rule functions (the strategies).
   - `price(self, order)` starts at `order.tickets * base_price`, passes the total through every rule in order, and returns it rounded to 2 decimals. The price can never go below `0`.
4. Run the program at the bottom of the starter.

Expected output:

```
Rules: group_discount, member_discount, weekend_fee
Fri x2: $40.00
Sat x5: $100.00
Sun x1 member: $17.00
Members only: $95.00
```
=== hint
In `price()`, loop `for rule in self.rules: total = rule(order, total)`, then return `round(max(total, 0), 2)`.
=== starter
from dataclasses import dataclass


@dataclass
class Order:
    tickets: int
    day: str
    member: bool = False


RULES = []

# 1. pricing_rule decorator

# 2. The three rules

# 3. Checkout class


# 4. The program (uncomment it when your code is ready)
# print("Rules:", ", ".join(rule.__name__ for rule in RULES))
# checkout = Checkout(20, RULES)
# print(f"Fri x2: ${checkout.price(Order(2, 'Fri')):.2f}")
# print(f"Sat x5: ${checkout.price(Order(5, 'Sat')):.2f}")
# print(f"Sun x1 member: ${checkout.price(Order(1, 'Sun', member=True)):.2f}")
# members_only = Checkout(20, [member_discount])
# print(f"Members only: ${members_only.price(Order(5, 'Sat', member=True)):.2f}")
=== solution
from dataclasses import dataclass


@dataclass
class Order:
    tickets: int
    day: str
    member: bool = False


RULES = []


def pricing_rule(func):
    RULES.append(func)
    return func


@pricing_rule
def group_discount(order, total):
    if order.tickets >= 5:
        return total * 0.9
    return total


@pricing_rule
def member_discount(order, total):
    if order.member:
        return total - 5
    return total


@pricing_rule
def weekend_fee(order, total):
    if order.day in ("Sat", "Sun"):
        return total + 2 * order.tickets
    return total


class Checkout:
    def __init__(self, base_price, rules):
        self.base_price = base_price
        self.rules = rules

    def price(self, order):
        total = order.tickets * self.base_price
        for rule in self.rules:
            total = rule(order, total)
        return round(max(total, 0), 2)


print("Rules:", ", ".join(rule.__name__ for rule in RULES))
checkout = Checkout(20, RULES)
print(f"Fri x2: ${checkout.price(Order(2, 'Fri')):.2f}")
print(f"Sat x5: ${checkout.price(Order(5, 'Sat')):.2f}")
print(f"Sun x1 member: ${checkout.price(Order(1, 'Sun', member=True)):.2f}")
members_only = Checkout(20, [member_discount])
print(f"Members only: ${members_only.price(Order(5, 'Sat', member=True)):.2f}")
=== tests
output | Prints every price | Rules: group_discount, member_discount, weekend_fee\nFri x2: $40.00\nSat x5: $100.00\nSun x1 member: $17.00\nMembers only: $95.00
expr | The decorator registers each rule once and returns it unchanged | RULES == [group_discount, member_discount, weekend_fee] and group_discount(Order(5, "Mon"), 100) == 90
expr | Each rule applies only when it should | member_discount(Order(1, "Mon"), 50) == 50 and weekend_fee(Order(3, "Sun"), 10) == 16 and weekend_fee(Order(3, "Tue"), 10) == 10
expr | Checkout uses only the rules it is given | Checkout(10, [group_discount]).price(Order(10, "Sat")) == 90 and Checkout(10, []).price(Order(3, "Sat")) == 30
expr | Prices are rounded and never negative | Checkout(10, [lambda o, t: t - 100]).price(Order(1, "Mon")) == 0 and Checkout(3.333, []).price(Order(3, "Mon")) == 10.0
code | Uses @pricing_rule | /^\s*@pricing_rule\s*$/m
