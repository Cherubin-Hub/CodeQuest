---
title: Step 4: The Inventory Report
kind: theory_practice
xp: 15
---
=== theory
Closing time! The shop owner wants a neat report that flags plants running low, so they know what to reorder.

Collect the low-stock plants in a **set**: you only need to ask "is this plant low?", and `in` on a set answers that instantly. Then line the report up with format specs:

```python
low = {"Mint"}
for herb, qty in {"Mint": 1, "Sage": 9}.items():
    line = f"{herb:<8}{qty:>3}"
    if herb in low:
        line += "  low"
    print(line)
```

```
Mint      1  low
Sage      9
```

`:<8` pads the name to 8 characters on the left side, and `:>3` right-aligns the number, so the columns line up.
=== task
Below the `# Step 4` comment:

1. Write `low_stock(limit)` that returns a **set** of the plants in `stock` whose quantity is **below** `limit`.
2. Write `print_report(limit)` that prints `Inventory report`, then one line per plant (in `stock` order) as the name left-aligned in 10 characters followed by the quantity right-aligned in 4 (`{plant:<10}{qty:>4}`). Add `  low` (two spaces, then `low`) to the end of the line when the plant is in the low-stock set. Finish with `Low stock: ` and the low plants sorted alphabetically, joined with `, `.
3. Call `print_report(5)`.

The new part of the output (it comes after the step 3 output):

```
Inventory report
Monstera     4  low
Fern        12
Cactus       5
Pothos       0  low
Aloe         2  low
Low stock: Aloe, Monstera, Pothos
```
=== hint
Build the set with `low.add(plant)` inside a loop over `stock.items()`. For the last line: `", ".join(sorted(low))`.
=== starter
# Plant Shop Inventory
stock = {"Monstera": 4, "Fern": 10, "Cactus": 7, "Pothos": 2}


def total_plants():
    return sum(stock.values())


def print_stock():
    for plant, qty in stock.items():
        print(f"{plant}: {qty}")
    print(f"Total: {total_plants()} plants")


print_stock()


def restock(plant, amount):
    if amount <= 0:
        return False
    stock[plant] = stock.get(plant, 0) + amount
    return True


def sell(plant, amount):
    if amount <= 0 or plant not in stock:
        return False
    if stock[plant] < amount:
        return False
    stock[plant] -= amount
    return True


print(restock("Fern", 5))
print(restock("Aloe", 3))
print(sell("Cactus", 2))
print(sell("Pothos", 9))
print(sell("Orchid", 1))
print_stock()

# Step 3: process the day's orders and report the failed ones
orders = [
    {"plant": "Fern", "qty": 3},
    {"plant": "Monstera", "qty": 6},
    {"plant": "Aloe", "qty": 1},
    {"plant": "Bonsai", "qty": 1},
    {"plant": "Pothos", "qty": 2},
]


def process_orders(orders):
    failed = []
    for order in orders:
        if not sell(order["plant"], order["qty"]):
            failed.append(order)
    return failed


failed = process_orders(orders)
print(f"Failed orders: {len(failed)}")
for order in failed:
    print(f"- {order['qty']} x {order['plant']}")

# Step 4: write low_stock() and print_report(), then print the report

=== solution
# Plant Shop Inventory
stock = {"Monstera": 4, "Fern": 10, "Cactus": 7, "Pothos": 2}


def total_plants():
    return sum(stock.values())


def print_stock():
    for plant, qty in stock.items():
        print(f"{plant}: {qty}")
    print(f"Total: {total_plants()} plants")


print_stock()


def restock(plant, amount):
    if amount <= 0:
        return False
    stock[plant] = stock.get(plant, 0) + amount
    return True


def sell(plant, amount):
    if amount <= 0 or plant not in stock:
        return False
    if stock[plant] < amount:
        return False
    stock[plant] -= amount
    return True


print(restock("Fern", 5))
print(restock("Aloe", 3))
print(sell("Cactus", 2))
print(sell("Pothos", 9))
print(sell("Orchid", 1))
print_stock()

# Step 3: process the day's orders and report the failed ones
orders = [
    {"plant": "Fern", "qty": 3},
    {"plant": "Monstera", "qty": 6},
    {"plant": "Aloe", "qty": 1},
    {"plant": "Bonsai", "qty": 1},
    {"plant": "Pothos", "qty": 2},
]


def process_orders(orders):
    failed = []
    for order in orders:
        if not sell(order["plant"], order["qty"]):
            failed.append(order)
    return failed


failed = process_orders(orders)
print(f"Failed orders: {len(failed)}")
for order in failed:
    print(f"- {order['qty']} x {order['plant']}")


def low_stock(limit):
    low = set()
    for plant, qty in stock.items():
        if qty < limit:
            low.add(plant)
    return low


def print_report(limit):
    low = low_stock(limit)
    print("Inventory report")
    for plant, qty in stock.items():
        line = f"{plant:<10}{qty:>4}"
        if plant in low:
            line += "  low"
        print(line)
    print(f"Low stock: {', '.join(sorted(low))}")


print_report(5)
=== tests
includes | Prints the inventory report | Inventory report\nMonstera     4  low\nFern        12\nCactus       5\nPothos       0  low\nAloe         2  low\nLow stock: Aloe, Monstera, Pothos
expr | low_stock() returns a set | isinstance(low_stock(5), set)
expr | low_stock() uses the limit | low_stock(5) == {"Monstera", "Pothos", "Aloe"} and low_stock(1) == {"Pothos"} and low_stock(13) == set(stock)
code | Aligns with format specs | /:\s*<\s*10\s*\}[\s\S]*:\s*>\s*4\s*\}/
output | Prints the full program output | Monstera: 4\nFern: 10\nCactus: 7\nPothos: 2\nTotal: 23 plants\nTrue\nTrue\nTrue\nFalse\nFalse\nMonstera: 4\nFern: 15\nCactus: 5\nPothos: 2\nAloe: 3\nTotal: 29 plants\nFailed orders: 2\n- 6 x Monstera\n- 1 x Bonsai\nInventory report\nMonstera     4  low\nFern        12\nCactus       5\nPothos       0  low\nAloe         2  low\nLow stock: Aloe, Monstera, Pothos
