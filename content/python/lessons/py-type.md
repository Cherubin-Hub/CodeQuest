---
title: Checking Types with type()
kind: theory_practice
---
=== theory
Every value in Python has a **type**, and the type decides what you can do with it (you can add numbers, but you can't add a number to text). The built-in `type()` tells you what you are holding:

```python
print(type(99))        # <class 'int'>
print(type("99"))      # <class 'str'>
```

Notice that `99` and `"99"` look alike but are completely different types! Here are the five you know so far:

| Value | Type | Printed as |
|---|---|---|
| `12` | whole number | `<class 'int'>` |
| `0.75` | decimal number | `<class 'float'>` |
| `"pizza"` | text | `<class 'str'>` |
| `False` | boolean | `<class 'bool'>` |
| `None` | "no value" | `<class 'NoneType'>` |

`type()` is a great debugging tool: when something behaves strangely, check what type it really is.
=== task
Print the type of each of the five variables, one per line, in this order: `level`, `speed`, `name`, `alive`, `pet`.

Expected output:

```
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
<class 'NoneType'>
```
=== hint
`type()` finds the type, and `print()` shows it, so one goes inside the other. You need five lines, in the order the task lists.
=== starter
level = 7
speed = 2.5
name = "Pixel"
alive = True
pet = None

# Your code here
=== solution
level = 7
speed = 2.5
name = "Pixel"
alive = True
pet = None

print(type(level))
print(type(speed))
print(type(name))
print(type(alive))
print(type(pet))
=== tests
code | Uses type() | /type\s*\(/
nocode | Does not print the class names as text | /["']<class/
expr | Variables keep their values | level == 7 and speed == 2.5 and name == "Pixel" and alive is True and pet is None
output | Prints all five types | <class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>\n<class 'NoneType'>
=== quiz
? What does this print?
```python
print(type("42"))
```
+ `<class 'str'>`
- `<class 'int'>`
- `42`
> The quotes make `"42"` text, even though it looks like a number.

? What does this print?
```python
print(type(3.0))
```
- `<class 'int'>`
+ `<class 'float'>`
- `<class 'str'>`
> A number with a decimal point is a float, even when the decimals are zero.

? Which of these values is a boolean?
- `"True"`
+ `False`
- `0`
- `None`
> `True` and `False` without quotes are booleans. `"True"` in quotes is a string, and `None` has its own type.
