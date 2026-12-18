---
title: Default Arguments
kind: theory_practice
---
=== theory
A parameter can have a **default value**, used whenever the caller leaves that argument out:

```python
def brew(drink, cups=1):
    return f"{cups} x {drink}"

print(brew("latte"))       # 1 x latte
print(brew("mocha", 3))    # 3 x mocha
```

Write the default with `=` in the `def` line. If an argument is given, it replaces the default.

One rule: parameters **with** defaults must come **after** the ones without. `def brew(cups=1, drink):` is a syntax error.

Defaults make functions friendlier: the common case stays short, while special cases are still possible.
=== task
Write `heal(hp, potion=20)` that returns `hp + potion`, but never more than `100` (the max health). If the total is above 100, return `100`.

Then print the results of these calls, one per line:

```python
heal(50)
heal(50, 35)
heal(90)
```

Expected output:

```
70
85
100
```
=== hint
Put the default right in the `def` line: `potion=___`. Inside, add the two values first, then use an `if` to return `100` when the total is too big.
=== starter
def heal(hp, potion):
    pass  # placeholder: replace this with your code


# Your code here

=== solution
def heal(hp, potion=20):
    total = hp + potion
    if total > 100:
        return 100
    return total


print(heal(50))
print(heal(50, 35))
print(heal(90))
=== tests
code | Gives potion a default of 20 | /potion\s*=\s*20/
expr | heal(50) uses the default | heal(50) == 70 and heal(10) == 30
expr | heal(50, 35) uses the given value | heal(50, 35) == 85 and heal(0, 5) == 5
expr | Caps at 100 | heal(90) == 100 and heal(70, 60) == 100
output | Prints the three results | 70\n85\n100
=== quiz
? What does this print?
```python
def bake(item, trays=2):
    return f"{trays} trays of {item}"

print(bake("muffins", 5))
```
- `2 trays of muffins`
+ `5 trays of muffins`
- `7 trays of muffins`
> When you pass a value, it replaces the default. The default `2` is only used when the second value is left out.

? Which `def` line is correct?
- `def ship(express=False, address):`
+ `def ship(address, express=False):`
- `def ship(address, express==False):`
> Parameters with defaults go after the ones without. A default uses one `=`, because it gives a value; `==` compares.

? What does this print?
```python
def water(plant, cups=1):
    print(plant, cups)

water("fern")
```
+ `fern 1`
- `fern`
- An error, because `cups` is missing
> `cups` was left out, so it uses its default value `1`.
