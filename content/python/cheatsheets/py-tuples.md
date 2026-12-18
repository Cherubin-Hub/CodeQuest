## Creating tuples
```python
spot = (52, 13)            # a fixed pair
date = (2026, 9, 1)
one = ("solo",)            # one item: the comma matters
not_tuple = ("solo")       # just a string
```

## Reading tuples
```python
date[0]          # 2026
date[-1]         # 1
date[:2]         # (2026, 9)
len(date)        # 3
9 in date        # True
```

## Immutable
```python
date[1] = 10                 # TypeError
moved = date[:2] + (15,)     # build a new tuple instead: (2026, 9, 15)
```

## Unpacking
```python
lat, lon = spot              # names must match the item count
a, b = b, a                  # swap
first, *rest = [4, 8, 15]    # 4 and [8, 15]
head, *mid, tail = "abcd"    # 'a', ['b', 'c'], 'd'
```

## Returning several values
```python
def low_high(nums):
    return min(nums), max(nums)    # returns one tuple

low, high = low_high([7, 2, 9])    # 2 and 9
```

## zip() and enumerate()
```python
names = ["Ada", "Bo"]
scores = [90, 75]
for name, score in zip(names, scores):
    print(name, score)

list(zip(names, scores))     # [('Ada', 90), ('Bo', 75)]
list(enumerate(names))       # [(0, 'Ada'), (1, 'Bo')]

for i, (name, score) in enumerate(zip(names, scores), start=1):
    print(i, name, score)
```

`zip()` stops at the shortest list.
