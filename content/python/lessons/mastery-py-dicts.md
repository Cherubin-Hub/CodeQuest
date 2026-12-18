---
title: Mastery Challenge
kind: mastery
---
=== theory
Market day is over, and the farmers' market stall needs its end-of-day report! You have a list of order dicts. Turn it into totals with the counting pattern, loop over `items()` to print them, and find the winners. This one uses everything from the chapter: reading fields, `get()` with a default, building new dicts and looping over pairs.
=== task
Each order in `orders` has `"customer"`, `"item"`, `"qty"` and `"price"` (price per unit).

1. `units_by_item(orders)` returns a dict mapping each item to the total `qty` sold.
2. `spend_by_customer(orders)` returns a dict mapping each customer to their total spend (`qty * price` for each of their orders, added up).
3. `best_key(totals)` returns the key with the largest value in any dict of positive numbers. On a tie, keep the key that comes first.
4. Print the report below. Indent each pair line with two spaces, and format money with `:.2f`.

Keys appear in the order they first show up in `orders`. Expected output:

```
Units sold
  apples: 10
  honey: 2
  pears: 5
Spend by customer
  Ada: $5.50
  Ben: $12.25
  Cleo: $13.00
Best seller: apples
Top customer: Cleo
```
=== hint
Both totals use `totals[key] = totals.get(key, 0) + amount`. `best_key` is the same "keep the best so far" loop you wrote for the wettest day.
=== starter
orders = [
    {"customer": "Ada", "item": "apples", "qty": 4, "price": 0.75},
    {"customer": "Ben", "item": "honey", "qty": 1, "price": 8.5},
    {"customer": "Ada", "item": "pears", "qty": 2, "price": 1.25},
    {"customer": "Cleo", "item": "apples", "qty": 6, "price": 0.75},
    {"customer": "Ben", "item": "pears", "qty": 3, "price": 1.25},
    {"customer": "Cleo", "item": "honey", "qty": 1, "price": 8.5},
]


def units_by_item(orders):
    # Your code here
    pass


def spend_by_customer(orders):
    # Your code here
    pass


def best_key(totals):
    # Your code here
    pass


# Print the report here

=== solution
orders = [
    {"customer": "Ada", "item": "apples", "qty": 4, "price": 0.75},
    {"customer": "Ben", "item": "honey", "qty": 1, "price": 8.5},
    {"customer": "Ada", "item": "pears", "qty": 2, "price": 1.25},
    {"customer": "Cleo", "item": "apples", "qty": 6, "price": 0.75},
    {"customer": "Ben", "item": "pears", "qty": 3, "price": 1.25},
    {"customer": "Cleo", "item": "honey", "qty": 1, "price": 8.5},
]


def units_by_item(orders):
    units = {}
    for order in orders:
        item = order["item"]
        units[item] = units.get(item, 0) + order["qty"]
    return units


def spend_by_customer(orders):
    spend = {}
    for order in orders:
        name = order["customer"]
        spend[name] = spend.get(name, 0) + order["qty"] * order["price"]
    return spend


def best_key(totals):
    best = None
    best_value = 0
    for key, value in totals.items():
        if value > best_value:
            best = key
            best_value = value
    return best


units = units_by_item(orders)
spend = spend_by_customer(orders)

print("Units sold")
for item, qty in units.items():
    print(f"  {item}: {qty}")

print("Spend by customer")
for name, total in spend.items():
    print(f"  {name}: ${total:.2f}")

print(f"Best seller: {best_key(units)}")
print(f"Top customer: {best_key(spend)}")
=== tests
expr | units_by_item() adds up quantities | units_by_item([{"customer": "Z", "item": "kale", "qty": 2, "price": 1.0}, {"customer": "Y", "item": "kale", "qty": 5, "price": 1.0}, {"customer": "Y", "item": "eggs", "qty": 1, "price": 3.0}]) == {"kale": 7, "eggs": 1}
expr | spend_by_customer() adds up qty * price | spend_by_customer([{"customer": "Mo", "item": "jam", "qty": 2, "price": 3.5}, {"customer": "Li", "item": "jam", "qty": 1, "price": 3.5}, {"customer": "Mo", "item": "figs", "qty": 4, "price": 0.5}]) == {"Mo": 9.0, "Li": 3.5}
expr | best_key() finds the largest value | best_key({"a": 3, "b": 11, "c": 7}) == "b" and best_key({"x": 5, "y": 5}) == "x"
code | Uses the get(..., 0) pattern | /\.get\s*\(\s*\w+\s*,\s*0\s*\)/
output | Prints the market report | Units sold\n  apples: 10\n  honey: 2\n  pears: 5\nSpend by customer\n  Ada: $5.50\n  Ben: $12.25\n  Cleo: $13.00\nBest seller: apples\nTop customer: Cleo
