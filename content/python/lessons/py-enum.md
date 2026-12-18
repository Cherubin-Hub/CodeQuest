---
title: Enums
kind: theory_practice
---
=== theory
Plain strings like `"medium"` are easy to mistype: `"meduim"` slips by without an error. An **enum** is a fixed set of named constants:

```python
from enum import Enum

class Light(Enum):
    RED = "stop"
    AMBER = "wait"
    GREEN = "go"
```

Each member has a `.name` and a `.value`:

```python
signal = Light.AMBER
print(signal)          # Light.AMBER
print(signal.name)     # AMBER
print(signal.value)    # wait
print(Light("go"))     # Light.GREEN  (look up by value)
```

A few handy facts:

- `for light in Light:` loops over the members in the order you wrote them.
- Compare members with `is` or `==`: `signal is Light.AMBER` is `True`.
- A member is **not** equal to its value: `Light.GREEN == "go"` is `False`. That's on purpose, so a stray string can't sneak in.
- A typo like `Light.GREN` raises an `AttributeError` right away, instead of hiding a bug.
=== task
A coffee roaster labels its beans by roast. Write:

1. An enum `Roast` with members `LIGHT = 1`, `MEDIUM = 2` and `DARK = 3`.
2. `label(roast)`: return the name in title case plus the value, like `"Dark (level 3)"`.
3. `darker(roast)`: return the next darker roast. `DARK` stays `DARK`. Look the next member up by value with `Roast(...)`.

Keep the given lines at the bottom. Expected output:

```
Light (level 1)
Medium (level 2)
Dark (level 3)
Roast.MEDIUM
DARK
True
False
```
=== hint
`roast.name.title()` turns `"MEDIUM"` into `"Medium"`. For the next roast, use `Roast(roast.value + 1)`.
=== starter
from enum import Enum


class Roast(Enum):
    # Your code here: LIGHT, MEDIUM and DARK
    pass


def label(roast):
    # Your code here
    pass


def darker(roast):
    # Your code here
    pass


for roast in Roast:
    print(label(roast))
print(darker(Roast.LIGHT))
print(darker(Roast.DARK).name)
print(Roast(2) is Roast.MEDIUM)
print(Roast.MEDIUM == 2)
=== solution
from enum import Enum


class Roast(Enum):
    LIGHT = 1
    MEDIUM = 2
    DARK = 3


def label(roast):
    return f"{roast.name.title()} (level {roast.value})"


def darker(roast):
    if roast is Roast.DARK:
        return Roast.DARK
    return Roast(roast.value + 1)


for roast in Roast:
    print(label(roast))
print(darker(Roast.LIGHT))
print(darker(Roast.DARK).name)
print(Roast(2) is Roast.MEDIUM)
print(Roast.MEDIUM == 2)
=== tests
expr | Roast has LIGHT, MEDIUM and DARK | issubclass(Roast, __import__("enum").Enum) and [(r.name, r.value) for r in Roast] == [("LIGHT", 1), ("MEDIUM", 2), ("DARK", 3)]
expr | label() formats a roast | label(Roast.DARK) == "Dark (level 3)" and label(Roast.LIGHT) == "Light (level 1)"
expr | darker() steps up and stops at DARK | darker(Roast.LIGHT) is Roast.MEDIUM and darker(Roast.MEDIUM) is Roast.DARK and darker(Roast.DARK) is Roast.DARK
code | Roast is an Enum class | /class\s+Roast\s*\(\s*(enum\.)?Enum\s*\)/
output | Prints the roast details | Light (level 1)\nMedium (level 2)\nDark (level 3)\nRoast.MEDIUM\nDARK\nTrue\nFalse
=== quiz
? What does this print?
```python
from enum import Enum

class Size(Enum):
    SMALL = "S"
    LARGE = "L"

print(Size.LARGE.value, Size("S").name)
```
- `LARGE SMALL`
+ `L SMALL`
- `L S`
> `.value` is `"L"`. `Size("S")` looks a member up by value, giving `Size.SMALL`, whose name is `"SMALL"`.

? What is `Size.SMALL == "S"`?
- `True`, because the value is `"S"`
+ `False`, because a member is not equal to its raw value
- An `AttributeError`
> Enum members only equal themselves. Compare with `Size.SMALL` or check `.value` explicitly.

? What is the biggest benefit of an enum over plain strings?
- Enums use less memory
+ A typo in a member name raises an error right away, and the allowed values are listed in one place
- Enums can be changed while the program runs
> `Size.SMOLL` fails loudly, but the string `"smoll"` would quietly slip through.
