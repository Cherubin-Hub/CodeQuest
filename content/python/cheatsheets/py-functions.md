## Define and call
```python
def greet():
    print("Hi!")

greet()
```

## Parameters and return
```python
def add(a, b):
    return a + b

result = add(2, 3)          # 5
```

## Default arguments
```python
def brew(drink, cups=1):    # defaults go last
    return f"{cups} x {drink}"

brew("tea")                 # 1 x tea
```

## Keyword arguments
```python
brew(cups=2, drink="cocoa") # order doesn't matter
```

## Scope
```python
bonus = 5                   # global: readable inside functions
def score(p):
    total = p + bonus       # local: only inside score()
    return total
# Prefer returning values over the global keyword
```

## Early return
```python
def check(age):
    if age < 0:
        return "invalid"    # stops here
    return "ok"
```
