---
title: Safe Lookups with get() and in
kind: theory_practice
---
=== theory
A `KeyError` is no fun when a missing key is perfectly normal. Dictionaries give you two safe ways to deal with it.

**`get()`** returns the value, or a fallback when the key is missing. Without a fallback it returns `None`:

```python
rooms = {"Fossils": "East wing", "Gems": "Level 2"}
print(rooms.get("Gems"))                  # Level 2
print(rooms.get("Dinosaurs"))             # None
print(rooms.get("Dinosaurs", "Ask staff"))  # Ask staff
```

**`in`** checks whether a **key** exists before you use it:

```python
if "Fossils" in rooms:
    print("Head to the", rooms["Fossils"])
```

Careful: `in` looks at the keys only, never the values. `"Level 2" in rooms` is `False`, even though `"Level 2"` is one of the values.

Pick `get()` when a default value makes sense, and `in` when you want to do something different for a missing key, like printing a warning. Neither one changes the dict.
=== task
A library keeps book titles and their shelves in `shelves`.

1. Write `shelf_for(title)` that returns the shelf for `title`, or `"Ask at the desk"` when the title isn't in `shelves`. Use `get()` with a default.
2. Write `is_stocked(title)` that returns `True` when `title` is a key of `shelves`, otherwise `False`. Use `in`.
3. The starter already loops over `requests` and prints the results.

Expected output:

```
Emma -> B2
Dune -> Ask at the desk
Matilda -> C7
Stocked Dune? False
Stocked Emma? True
```
=== hint
`return shelves.get(title, "Ask at the desk")`, and `return title in shelves` (the `in` check is already `True` or `False`).
=== starter
shelves = {"Emma": "B2", "Matilda": "C7", "Beloved": "A4"}


def shelf_for(title):
    # Your code here
    pass


def is_stocked(title):
    # Your code here
    pass


requests = ["Emma", "Dune", "Matilda"]
for title in requests:
    print(f"{title} -> {shelf_for(title)}")

print(f"Stocked Dune? {is_stocked('Dune')}")
print(f"Stocked Emma? {is_stocked('Emma')}")
=== solution
shelves = {"Emma": "B2", "Matilda": "C7", "Beloved": "A4"}


def shelf_for(title):
    return shelves.get(title, "Ask at the desk")


def is_stocked(title):
    return title in shelves


requests = ["Emma", "Dune", "Matilda"]
for title in requests:
    print(f"{title} -> {shelf_for(title)}")

print(f"Stocked Dune? {is_stocked('Dune')}")
print(f"Stocked Emma? {is_stocked('Emma')}")
=== tests
expr | shelf_for() finds a stocked book | shelf_for("Beloved") == "A4"
expr | shelf_for() falls back for a missing book | shelf_for("Persuasion") == "Ask at the desk"
expr | is_stocked() checks the keys | is_stocked("Matilda") is True and is_stocked("C7") is False
code | Uses get() with a default | /\.get\s*\(\s*title\s*,/
output | Prints the lookups | Emma -> B2\nDune -> Ask at the desk\nMatilda -> C7\nStocked Dune? False\nStocked Emma? True
=== quiz
? What does this print?
```python
ages = {"Kit": 4, "Bo": 9}
print(ages.get("Max"))
```
- `0`
+ `None`
- `KeyError: 'Max'`
> Without a default, `get()` returns `None` for a missing key instead of raising an error.

? Given `colors = {"sky": "blue"}`, what is `"blue" in colors`?
- `True`
+ `False`
- It raises an error
> `in` checks the keys of a dict. `"blue"` is a value, so the answer is `False`.

? What does this print?
```python
stock = {"pears": 0}
print(stock.get("pears", 10))
```
+ `0`
- `10`
- `None`
> The key exists, so `get()` returns its real value, `0`. The default is only used when the key is missing.
