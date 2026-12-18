---
title: Booleans
kind: theory_practice
---
=== theory
A **boolean** has only two possible values: `True` or `False`. Think of it as a yes/no switch.

```python
door_open = True
has_key = False
print(door_open, has_key)   # True False
```

Two rules to remember:

- They start with a **capital letter**. `true` (lowercase) is not a boolean, Python will think it's an unknown variable name.
- **No quotes.** `"True"` is a string that happens to spell the word, while `True` is the real boolean.

Booleans are perfect for tracking state in a game: is the level complete? Is the shield active? Is music muted? Soon you'll use them to make decisions, and comparisons like `5 > 3` will produce booleans for you.
=== task
Your character is sneaking through a castle.

1. Create `is_invisible` set to `True`.
2. Create `has_map` set to `False`.
3. Print both on one line with one `print()` call.

Expected output:

```
True False
```
=== hint
Booleans start with a capital letter and never have quotes around them.
=== starter
# Your code here
=== solution
is_invisible = True
has_map = False
print(is_invisible, has_map)
=== tests
expr | is_invisible is True | is_invisible is True
expr | has_map is False | has_map is False
nocode | Booleans are not in quotes | /["'](True|False)["']/
output | Prints both booleans | True False
=== quiz
? Which of these is a real boolean?
- `true`
- `"True"`
+ `True`
> Booleans start with a capital letter and have no quotes. `"True"` is just a string, and `true` is an unknown name.

? How many different values can a boolean have?
- One
+ Two
- As many as you like
> A boolean is a yes/no switch: it's either `True` or `False`.

? What does this print?
```python
lamp_on = False
lamp_on = True
print(lamp_on)
```
- `False`
+ `True`
- `False True`
> A boolean is a value like any other, so the second assignment replaces the first.
