## Define and call
```python
def greet():
    print("Hi!")

greet()
```

## pass
```python
def plan():
    pass                    # do nothing: holds the spot for code
```

## Parameters and return
```python
def add(a, b):              # a and b are parameters
    return a + b

result = add(2, 3)          # 2 and 3 are arguments; result is 5
# no return  ->  the function gives back None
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
# Lists are special: changing a list's items in a function
# changes the original list
```

## Early return
```python
def check(age):
    if age < 0:
        return "invalid"    # stops here
    return "ok"
```

## Search a loop, return early
```python
def has_vowel(word):
    for ch in word:
        if ch in "aeiou":
            return True     # found: stop searching
    return False            # after the loop: nothing found
```
