## *args and **kwargs
```python
def total(*prices):            # prices is a tuple
    return sum(prices)

def label(name, **specs):      # specs is a dict
    return f"{name} {specs}"

total(2, 3, 5)                 # 10
label("Comet", gears=21)       # "Comet {'gears': 21}"
```

## Unpacking into a call
```python
nums = [3, 4]
opts = {"gears": 7}
total(*nums)                   # same as total(3, 4)
label("Bolt", **opts)          # same as label("Bolt", gears=7)
```

## Functions are values
```python
def double(n):
    return n * 2

twice = double                 # no () = the function itself
steps = [double, str]
menu = {"double": double}
menu["double"](5)              # 10
```

## Lambda
```python
lambda n: n * 2                # one expression, returned automatically
lambda w, h: w * h
lambda t: "hot" if t > 25 else "mild"
```

## Sorting with key=
```python
sorted(words, key=len)
sorted(rows, key=lambda r: r["score"], reverse=True)
sorted(rows, key=lambda r: (-r["wins"], r["name"]))   # tie-break
rows.sort(key=lambda r: r["name"])                    # in place, returns None
min(rows, key=lambda r: r["time"])
max(rows, key=lambda r: r["time"])
```

## map() and filter()
```python
list(map(int, ["4", "9"]))                 # [4, 9]
list(filter(lambda n: n > 5, [3, 8, 6]))   # [8, 6]
[int(s) for s in ["4", "9"]]               # comprehension twin
[n for n in [3, 8, 6] if n > 5]
```

## any() and all()
```python
any(t > 30 for t in temps)     # at least one True
all(t > 0 for t in temps)      # every one True
any([])                        # False
all([])                        # True
```

## Closures and nonlocal
```python
def make_counter():
    count = 0
    def tick():
        nonlocal count         # needed to change an outer variable
        count += 1
        return count
    return tick

clicks = make_counter()
clicks()                       # 1
clicks()                       # 2
```
