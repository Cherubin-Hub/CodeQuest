## Rounding up with // and %
```python
boxes = items // PER_BOX
if items % PER_BOX > 0:   # leftovers?
    boxes += 1
```

## Constants
```python
SLICES_PER_PIZZA = 8   # UPPER_CASE = never changes
```

## Totals with a fixed fee
```python
total = count * price + fee   # * before +
```

## Splitting a bill
```python
share = total / people
print(f"Each pays ${share:.2f}")
```

## Special case with if
```python
if people == 1:
    print("Solo feast!")
else:
    print(f"Each pays ${share:.2f}")
```

## One-line summaries
```python
print(f"A: {a}", f"B: {b}", sep=" | ")   # A: 1 | B: 2
```
