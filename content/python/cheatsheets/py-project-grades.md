## if / elif ladder in a function
```python
def letter_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    else:
        return "F"   # first true branch wins
```

## Average with rounding
```python
def average(a, b, c):
    return round((a + b + c) / 3, 1)   # brackets around the sum!
```

## Functions calling functions
```python
def report(name, a, b, c):
    avg = average(a, b, c)
    print(f"{name}: average {avg}, grade {letter_grade(avg)}")
```

## Optional extra (if without else)
```python
if avg >= 90:
    print(f"{name} made the honor roll!")
```
