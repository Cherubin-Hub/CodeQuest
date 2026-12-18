## Stock as a dict
```python
stock = {"Monstera": 4, "Fern": 10}
sum(stock.values())              # total plants
for plant, qty in stock.items():
    print(f"{plant}: {qty}")
```

## Update with guard checks
```python
def restock(plant, amount):
    if amount <= 0:
        return False
    stock[plant] = stock.get(plant, 0) + amount   # new plants start at 0
    return True

def sell(plant, amount):
    if amount <= 0 or plant not in stock:
        return False
    if stock[plant] < amount:
        return False             # refuse, change nothing
    stock[plant] -= amount
    return True
```

## Process a list of order dicts
```python
failed = []
for order in orders:
    if not sell(order["plant"], order["qty"]):
        failed.append(order)     # keep the whole dict
```

## Low-stock set
```python
low = set()
for plant, qty in stock.items():
    if qty < limit:
        low.add(plant)
```

## Aligned report
```python
line = f"{plant:<10}{qty:>4}"    # left 10, right 4
if plant in low:
    line += "  low"
print(f"Low stock: {', '.join(sorted(low))}")
```
