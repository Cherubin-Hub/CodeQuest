---
title: Step 2: Restocking and Selling
kind: theory_practice
xp: 15
---
=== theory
A shop's stock changes all day. Deliveries arrive, and customers buy plants. Both jobs update the `stock` dict, but each needs **guard checks** so the numbers stay sensible.

```python
seeds = {"Tomato": 5}

def take(name, amount):
    if name not in seeds or seeds[name] < amount:
        return False      # refuse, change nothing
    seeds[name] -= amount
    return True
```

Returning `True` or `False` tells the caller whether the job worked. A refused sale leaves the dict untouched. Restocking is friendlier: `stock.get(plant, 0)` lets a delivery of a brand-new plant create its key.
=== task
Below the `# Step 2` comment:

1. Write `restock(plant, amount)`. If `amount` is `0` or less, return `False`. Otherwise add `amount` to the plant's quantity (a new plant starts from `0`) and return `True`.
2. Write `sell(plant, amount)`. Return `False`, changing nothing, if `amount` is `0` or less, if `plant` isn't in `stock`, or if there aren't enough of it. Otherwise subtract `amount` and return `True`.
3. Print the results of these calls, in order: `restock("Fern", 5)`, `restock("Aloe", 3)`, `sell("Cactus", 2)`, `sell("Pothos", 9)`, `sell("Orchid", 1)`. Then call `print_stock()` again.

Full expected output:

```
Monstera: 4
Fern: 10
Cactus: 7
Pothos: 2
Total: 23 plants
True
True
True
False
False
Monstera: 4
Fern: 15
Cactus: 5
Pothos: 2
Aloe: 3
Total: 29 plants
```
=== hint
`stock[plant] = stock.get(plant, 0) + amount` handles new plants. In `sell`, check `plant not in stock` before you read `stock[plant]`.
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

# Step 2: write restock() and sell(), then try them out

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
=== tests
output | Prints the full step 2 output | Monstera: 4\nFern: 10\nCactus: 7\nPothos: 2\nTotal: 23 plants\nTrue\nTrue\nTrue\nFalse\nFalse\nMonstera: 4\nFern: 15\nCactus: 5\nPothos: 2\nAloe: 3\nTotal: 29 plants
expr | restock() adds a brand-new plant | restock("Basil", 4) == True and stock["Basil"] == 4
expr | restock() refuses an amount of 0 or less | restock("Fern", 0) == False and restock("Fern", -2) == False and stock["Fern"] == 15
expr | sell() takes plants off the shelf | sell("Monstera", 3) == True and stock["Monstera"] == 1
expr | sell() refuses bad sales without changing stock | sell("Cactus", 50) == False and sell("Tulip", 1) == False and sell("Cactus", 0) == False and stock["Cactus"] == 5 and "Tulip" not in stock
