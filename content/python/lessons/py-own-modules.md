---
title: Importing Your Own Modules
kind: theory_practice
---
=== theory
A module is just a `.py` file. If `tank_tools.py` sits in the same folder as `main.py`, you import it by its file name, without `.py`:

```python
import tank_tools                      # call it as tank_tools.fish_capacity(...)
from tank_tools import fish_capacity   # call it directly as fish_capacity(...)
```

Python searches the script's own folder first, then the standard library and installed packages (that search list lives in `sys.path`). The first import runs the file once and stores the module in `sys.modules`; later imports reuse it. That's also why you should never name your file `random.py` or `json.py`: it would hide the real module.

A module is an object, and its functions and constants are its attributes. It also has a few built-in ones:

```python
print(tank_tools.__name__)   # tank_tools
print(tank_tools.__doc__)    # the docstring at the top of the file
```

A module can list its public names in `__all__`. That list decides what `from tank_tools import *` brings in, and it tells readers which names are meant for them. Names starting with `_` are private by convention. Star imports hide where names come from, though, so prefer explicit imports.
=== task
The aquarium's helpers live in a module called `tank_tools`. It's already provided for you (pretend it's `tank_tools.py` next to your file). Here is its documentation:

| Name | What it is |
|---|---|
| docstring | `Helpers for the aquarium's fish tanks.` |
| `WATER_TEMP_C` | the constant `25` |
| `litres_to_gallons(litres)` | US gallons, rounded to 1 decimal |
| `fish_capacity(litres)` | how many small fish fit: one per 10 litres, rounded down |
| `__all__` | `["litres_to_gallons", "fish_capacity"]` |

1. Write `import tank_tools`. Print `Module: ` plus its `__name__`, and `About: ` plus its `__doc__`.
2. Print `Public: ` plus the names in `__all__`, sorted and joined with `", "`.
3. Also write `from tank_tools import fish_capacity`. For each tank in `tanks`, print `<name>: <gallons> gal, room for <n> fish`, using `tank_tools.litres_to_gallons()` and `fish_capacity()`.
4. Add up the capacities in a variable `total_fish` and print `Total fish: 74`.
5. Print `Keep every tank at 25 C` using `tank_tools.WATER_TEMP_C`.

Expected output:

```
Module: tank_tools
About: Helpers for the aquarium's fish tanks.
Public: fish_capacity, litres_to_gallons
Reef: 63.4 gal, room for 24 fish
Kelp: 25.1 gal, room for 9 fish
Pond: 108.3 gal, room for 41 fish
Total fish: 74
Keep every tank at 25 C
```
=== hint
Module attributes use a dot, just like methods: `tank_tools.__all__`, `tank_tools.WATER_TEMP_C`. `", ".join(sorted(...))` builds the public list.
=== setup
import sys as _sys, types as _types
_m = _types.ModuleType("tank_tools")
exec('''
"""Helpers for the aquarium's fish tanks."""

__all__ = ["litres_to_gallons", "fish_capacity"]

WATER_TEMP_C = 25


def litres_to_gallons(litres):
    return round(litres / 3.785, 1)


def fish_capacity(litres):
    return litres // 10


def _calibrate_heater():
    return WATER_TEMP_C
''', _m.__dict__)
_sys.modules["tank_tools"] = _m
del _sys, _types, _m
=== starter
tanks = {"Reef": 240, "Kelp": 95, "Pond": 410}

# 1-2. Import tank_tools and print its name, docstring and public names
# Your code here

# 3-4. Report on every tank and count the fish
total_fish = 0
# Your code here

# 5. Print the water temperature
# Your code here
=== solution
import tank_tools
from tank_tools import fish_capacity

tanks = {"Reef": 240, "Kelp": 95, "Pond": 410}

print(f"Module: {tank_tools.__name__}")
print(f"About: {tank_tools.__doc__}")
print(f"Public: {', '.join(sorted(tank_tools.__all__))}")

total_fish = 0
for name, litres in tanks.items():
    gallons = tank_tools.litres_to_gallons(litres)
    fish = fish_capacity(litres)
    total_fish += fish
    print(f"{name}: {gallons} gal, room for {fish} fish")
print(f"Total fish: {total_fish}")

print(f"Keep every tank at {tank_tools.WATER_TEMP_C} C")
=== tests
code | Imports the whole module | /^import\s+tank_tools\b/m
code | Imports fish_capacity by name | /from\s+tank_tools\s+import\s+[^\n]*\bfish_capacity\b/
expr | total_fish adds up every tank | total_fish == 74
output | Prints the aquarium report | Module: tank_tools\nAbout: Helpers for the aquarium's fish tanks.\nPublic: fish_capacity, litres_to_gallons\nReef: 63.4 gal, room for 24 fish\nKelp: 25.1 gal, room for 9 fish\nPond: 108.3 gal, room for 41 fish\nTotal fish: 74\nKeep every tank at 25 C
=== quiz
? Your project folder holds `main.py` and `bakery.py`. Which line imports `bakery.py` from `main.py`?
- `import bakery.py`
+ `import bakery`
- `import "./bakery"`
> You import a module by its file name without the `.py` extension.

? A module sets `__all__ = ["brew"]` and also defines `grind()` and `_clean()`. Which names does `from module import *` bring in?
+ Only `brew`
- `brew` and `grind`
- `brew`, `grind` and `_clean`
> When `__all__` exists, a star import takes exactly the names it lists, and nothing else.

? `main.py` runs `import tank_tools` twice. How many times does the code inside `tank_tools.py` run?
- Twice
+ Once
- Never, imports only read function names
> The first import runs the file and caches the module in `sys.modules`. The second import just reuses it.
