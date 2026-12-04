## for over a list
```python
for fruit in ["kiwi", "plum"]:
    print(fruit)
```

## Accumulator
```python
total = 0
for cost in [4, 6, 2]:
    total += cost        # 12
```

## enumerate()
```python
for n, fruit in enumerate(["kiwi", "plum"], start=1):
    print(f"{n}. {fruit}")   # 1. kiwi / 2. plum
```

## range(len()) to change items
```python
hp = [20, 50, 10]
for i in range(len(hp)):
    hp[i] += 5           # [25, 55, 15]
# for h in hp: h += 5   would NOT change the list
```
