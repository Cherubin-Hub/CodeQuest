---
title: Truthy and Falsy
kind: theory_practice
---
=== theory
In Python, *every* value can act like a boolean. `bool()` shows which way a value leans:

```python
print(bool(0))         # False
print(bool(""))        # False
print(bool(None))      # False
print(bool(25))        # True
print(bool("snacks"))  # True
```

Values that act like `False` are called **falsy**. The main ones are:

| Falsy value | Meaning |
|-------------|---------|
| `False` | the boolean itself |
| `0` and `0.0` | zero |
| `""` | an empty string |
| `None` | no value |

Everything else is **truthy**: any non-zero number (even `-1`), and any non-empty string (even `" "` or `"False"`!).

This lets you ask short questions like `bool(nickname)`: "is there a nickname at all, or is it empty?" Very soon you'll learn `if`, which runs code only when something is true. Then you'll write `if nickname:` and Python will check whether `nickname` is truthy for you.
=== task
Use `bool()` to check each given value:

1. `has_nickname` = `bool(nickname)`
2. `has_coins` = `bool(coins)`
3. `has_pet` = `bool(pet)`
4. `has_message` = `bool(message)`
5. Print all four on one line.

Expected output:

```
False True False True
```
=== hint
`message` contains a single space, so it isn't empty!
=== starter
nickname = ""
coins = -5
pet = None
message = " "
# Your code here
=== solution
nickname = ""
coins = -5
pet = None
message = " "
has_nickname = bool(nickname)
has_coins = bool(coins)
has_pet = bool(pet)
has_message = bool(message)
print(has_nickname, has_coins, has_pet, has_message)
=== tests
code | Uses bool() | /bool\s*\(/
expr | Falsy values give False | has_nickname is False and has_pet is False
expr | Truthy values give True | has_coins is True and has_message is True
nocode | Calculates the answers instead of typing True or False | /has_\w+\s*=\s*(True|False)\b/
output | Prints the four results | False True False True
=== quiz
? Which of these values is falsy?
- `-1`
- `"0"`
+ `0`
- `" "`
> Only zero is falsy among numbers. `"0"` and `" "` are non-empty strings, so they're truthy.

? What does this print?
```python
print(bool("False"))
```
+ `True`
- `False`
- An error
> `"False"` is a non-empty string, and any non-empty string is truthy, whatever it says.

? What does this print?
```python
print(bool(0.0), bool(3.5))
```
- `True True`
+ `False True`
- `False False`
> `0.0` is zero, so it's falsy. Any other number, like `3.5`, is truthy.
