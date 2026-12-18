---
title: Step 1: Stocking the Shelves
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **Plant Shop Inventory**! Over four steps you'll build the back office of a little plant shop: track stock, restock and sell plants, process a day of orders and print a tidy report.

A dict is the perfect stockroom: each plant name is a key, and its value is how many are on the shelf.

```python
jars = {"Basil": 3, "Mint": 8}
print(sum(jars.values()))   # 11
```

Wrapping the printing in a function means you can show the stock again after every change with a single call.
=== task
1. Create a dict `stock` with exactly these plants and quantities, in this order: `"Monstera"` → `4`, `"Fern"` → `10`, `"Cactus"` → `7`, `"Pothos"` → `2`.
2. Write `total_plants()` that **returns** the total number of plants in `stock` (use `sum()` on the values).
3. Write `print_stock()` that loops over `stock.items()`, prints each plant as `<plant>: <qty>`, then prints `Total: <n> plants` using `total_plants()`.
4. Call `print_stock()`.

Expected output:

```
Monstera: 4
Fern: 10
Cactus: 7
Pothos: 2
Total: 23 plants
```
=== hint
`return sum(stock.values())`, and inside `print_stock()`: `for plant, qty in stock.items():`.
=== starter
# Plant Shop Inventory
# Step 1: create stock, total_plants() and print_stock()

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
=== tests
output | Prints the stock and total | Monstera: 4\nFern: 10\nCactus: 7\nPothos: 2\nTotal: 23 plants
expr | stock holds the four plants | stock == {"Monstera": 4, "Fern": 10, "Cactus": 7, "Pothos": 2}
code | Loops with items() | /stock\.items\s*\(\s*\)/
expr | total_plants() follows the stock as it changes | stock.__setitem__("Ivy", 6) or total_plants() == 29
