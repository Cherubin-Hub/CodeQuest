## Logical
```python
a and b    # True if both are True
a or b     # True if at least one is True
not a      # flips True/False
```
Order: `not`, then `and`, then `or`.

## Truthy & falsy
```python
bool(0)      # False
bool("")     # False
bool(None)   # False
bool(-1)     # True
bool(" ")    # True
```
Falsy: `False`, `0`, `0.0`, `""`, `None`. Everything else is truthy.

## Chained comparisons
```python
18 <= temp <= 26   # same as temp >= 18 and temp <= 26
```

## Membership
```python
"fire" in "fireball"         # True
"ice" not in "fireball"      # True
"rare" in item.lower()       # ignore case
```
