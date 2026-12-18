---
title: Step 3: A Day of Orders
kind: theory_practice
xp: 15
---
=== theory
Orders don't arrive one call at a time. They come as a batch: a **list of dicts**, one dict per order. Your job is to run every order through `sell()` and keep track of the ones that couldn't be filled, so someone can phone those customers.

```python
deliveries = [{"town": "Oakby", "boxes": 2}, {"town": "Elmton", "boxes": 9}]
too_big = []
for d in deliveries:
    if d["boxes"] > 5:
        too_big.append(d)
print(too_big)   # [{'town': 'Elmton', 'boxes': 9}]
```

Collecting whole failed dicts, not just names, keeps every detail of the order for later.
=== task
Below the `# Step 3` comment:

1. Write `process_orders(orders)`. For each order dict, call `sell()` with its `"plant"` and `"qty"`. Return a list of the orders that failed (the order dicts themselves, in order).
2. Call it on `orders` and store the result in `failed`.
3. Print `Failed orders: <n>`, then one line per failed order as `- <qty> x <plant>`.

The new part of the output (it comes after the step 2 output):

```
Failed orders: 2
- 6 x Monstera
- 1 x Bonsai
```
=== hint
`sell()` already returns `True` or `False`, so `if not sell(order["plant"], order["qty"]):` tells you when to `append(order)`.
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
=== tests
output | Prints the full step 3 output | Monstera: 4\nFern: 10\nCactus: 7\nPothos: 2\nTotal: 23 plants\nTrue\nTrue\nTrue\nFalse\nFalse\nMonstera: 4\nFern: 15\nCactus: 5\nPothos: 2\nAloe: 3\nTotal: 29 plants\nFailed orders: 2\n- 6 x Monstera\n- 1 x Bonsai
expr | failed holds the two failed order dicts | failed == [{"plant": "Monstera", "qty": 6}, {"plant": "Bonsai", "qty": 1}]
expr | The good orders were taken from stock | stock["Fern"] == 12 and stock["Aloe"] == 2 and stock["Pothos"] == 0 and stock["Monstera"] == 4
expr | process_orders() works on a new batch | process_orders([{"plant": "Cactus", "qty": 1}, {"plant": "Cactus", "qty": 99}]) == [{"plant": "Cactus", "qty": 99}] and stock["Cactus"] == 4
code | Reads fields from each order dict | /\[\s*["']plant["']\s*\]/
