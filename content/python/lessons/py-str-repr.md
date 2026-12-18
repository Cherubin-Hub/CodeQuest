---
title: Friendly Printing with __str__ and __repr__
kind: theory_practice
---
=== theory
Printing an object normally shows `<__main__.Kite object at 0x7f...>`. Not very helpful! Two special methods fix that:

- `__str__` returns the **friendly** text for people. `print(obj)`, `str(obj)` and f-strings use it.
- `__repr__` returns the **developer** text, ideally code that would rebuild the object. `repr(obj)` uses it, and so does printing a **list** of objects.

```python
class Kite:
    def __init__(self, color, meters):
        self.color = color
        self.meters = meters

    def __str__(self):
        return f"{self.color} kite, {self.meters} m"

    def __repr__(self):
        return f"Kite({self.color!r}, {self.meters})"

sky = Kite("red", 30)
print(sky)
print([sky])
```

```
red kite, 30 m
[Kite('red', 30)]
```

The `!r` inside the f-string inserts the value's repr, so strings get their quotes: `'red'`.

Both methods must **return** a string, not print it. If you only write `__repr__`, Python uses it for `print()` too, so `__repr__` is a good one to always add.
=== task
Create a class `BoardGame` whose `__init__` takes `name`, `min_players` and `max_players` and stores them. Add:

- `__str__`, returning `"<name> (<min_players>-<max_players> players)"`.
- `__repr__`, returning `"BoardGame('<name>', <min_players>, <max_players>)"`, with quotes around the name.

The program at the bottom should print:

```
Lantern Harbor (2-4 players)
Moss and Mortar (1-5 players)
[BoardGame('Lantern Harbor', 2, 4), BoardGame('Moss and Mortar', 1, 5)]
```
=== hint
For the quotes, use `{self.name!r}` in the f-string. Remember to `return` the string.
=== starter
class BoardGame:
    def __init__(self, name, min_players, max_players):
        self.name = name
        self.min_players = min_players
        self.max_players = max_players

    # Add __str__ and __repr__ here


shelf = [BoardGame("Lantern Harbor", 2, 4), BoardGame("Moss and Mortar", 1, 5)]
for game in shelf:
    print(game)
print(shelf)
=== solution
class BoardGame:
    def __init__(self, name, min_players, max_players):
        self.name = name
        self.min_players = min_players
        self.max_players = max_players

    def __str__(self):
        return f"{self.name} ({self.min_players}-{self.max_players} players)"

    def __repr__(self):
        return f"BoardGame({self.name!r}, {self.min_players}, {self.max_players})"


shelf = [BoardGame("Lantern Harbor", 2, 4), BoardGame("Moss and Mortar", 1, 5)]
for game in shelf:
    print(game)
print(shelf)
=== tests
expr | str() gives the friendly text | str(BoardGame("Ziggurat", 2, 6)) == "Ziggurat (2-6 players)"
expr | repr() gives the rebuildable text | repr(BoardGame("Ziggurat", 2, 6)) == "BoardGame('Ziggurat', 2, 6)"
code | Defines __repr__ | /def\s+__repr__\s*\(\s*self\s*\)/
output | Prints the games and the shelf | Lantern Harbor (2-4 players)\nMoss and Mortar (1-5 players)\n[BoardGame('Lantern Harbor', 2, 4), BoardGame('Moss and Mortar', 1, 5)]
=== quiz
? What does this print?
```python
class Seed:
    def __init__(self, kind):
        self.kind = kind

    def __str__(self):
        return f"Seed of {self.kind}"

    def __repr__(self):
        return f"Seed({self.kind!r})"

print([Seed("basil")])
```
- `[Seed of basil]`
+ `[Seed('basil')]`
- `Seed of basil`
> Printing a list shows each item's `__repr__`, not its `__str__`.

? A class has `__repr__` but no `__str__`. What does `print(obj)` use?
- The default `<__main__... object at 0x...>` text
+ `__repr__`
- Nothing; it raises an error
> When `__str__` is missing, Python falls back to `__repr__`.

? What is wrong with this method?
```python
def __str__(self):
    print(f"Tent for {self.people}")
```
- It should be called `__print__`
+ It prints instead of returning a string
- `self` should not be a parameter
> `__str__` must `return` a string. Printing inside it returns `None`, which makes `print(obj)` fail with a `TypeError`.
