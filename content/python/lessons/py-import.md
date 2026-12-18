---
title: Importing Modules
kind: theory_practice
---
=== theory
A **module** is a file of Python code you can reuse. Python ships with a big **standard library** of modules, ready to use with no installing. To use one, **import** it at the top of your file.

There are three common forms:

```python
import math                 # the whole module; use math.<name>
from math import sqrt, pi   # copy chosen names in; use them directly
import statistics as stats  # a shorter nickname for the module
```

```python
print(math.floor(9.8))          # 9  (round down)
print(math.ceil(9.2))           # 10 (round up)
print(sqrt(49), round(pi, 2))   # 7.0 3.14
print(stats.median([3, 9, 4]))  # 4
```

`import math` keeps every name behind the `math.` prefix, so it's always clear where a function came from. `from ... import` is handy for names you use a lot, but only the names you list are available: after `from math import sqrt`, writing `math.sqrt` fails with a `NameError`, because the name `math` was never created.

Put imports at the very top of the file, one per line.
=== task
The bakery needs some numbers. Add these imports at the top:

- `import math`
- `from math import floor`
- `import statistics as stats`

Then replace the placeholder values:

1. `boxes`: how many boxes are needed to pack all the `cookies`, `per_box` in each. Round **up** with `math.ceil()`.
2. `full_boxes`: how many boxes can be filled completely. Round **down** with `floor()`.
3. `tray_area`: the area of a round tray, `math.pi * tray_radius ** 2`, rounded to 1 decimal.
4. `average`: the mean of `ratings`, using `stats.mean()`.

Expected output:

```
Boxes needed: 5
Full boxes: 4
Tray area: 706.9
Average rating: 4.2
```
=== hint
`math.ceil(cookies / per_box)` gives 5. Don't type 3.14 by hand: `math.pi` is more precise.
=== starter
# Add your imports here

cookies = 50
per_box = 12
tray_radius = 15
ratings = [4, 5, 3, 5, 4]

boxes = 0
full_boxes = 0
tray_area = 0
average = 0

print(f"Boxes needed: {boxes}")
print(f"Full boxes: {full_boxes}")
print(f"Tray area: {tray_area}")
print(f"Average rating: {average}")
=== solution
import math
from math import floor
import statistics as stats

cookies = 50
per_box = 12
tray_radius = 15
ratings = [4, 5, 3, 5, 4]

boxes = math.ceil(cookies / per_box)
full_boxes = floor(cookies / per_box)
tray_area = round(math.pi * tray_radius ** 2, 1)
average = stats.mean(ratings)

print(f"Boxes needed: {boxes}")
print(f"Full boxes: {full_boxes}")
print(f"Tray area: {tray_area}")
print(f"Average rating: {average}")
=== tests
expr | The four values are right | boxes == 5 and full_boxes == 4 and tray_area == 706.9 and average == 4.2
code | Imports math | /^\s*import\s+math\b/m
code | Imports floor from math | /^\s*from\s+math\s+import\s+[^\n]*\bfloor\b/m
code | Imports statistics as stats | /^\s*import\s+statistics\s+as\s+stats\b/m
nocode | Uses math.pi, not a typed-in 3.14 | /3\.14/
output | Prints the bakery numbers | Boxes needed: 5\nFull boxes: 4\nTray area: 706.9\nAverage rating: 4.2
=== quiz
? After `from math import sqrt`, which line works?
+ `print(sqrt(16))`
- `print(math.sqrt(16))`
- `print(sqrt.math(16))`
> `from ... import` copies the name `sqrt` in directly. The name `math` itself was never created, so `math.sqrt` raises a `NameError`.

? What does this print?
```python
import math
print(math.floor(7.9), math.ceil(7.1))
```
- `8 7`
+ `7 8`
- `7.9 7.1`
> `floor` always rounds down and `ceil` always rounds up, whatever the decimals.

? What does `import statistics as stats` do?
- Imports only the `stats` function from `statistics`
+ Imports the `statistics` module and lets you refer to it as `stats`
- Renames the `statistics` file on disk
> `as` gives the module a nickname in your file. You then write `stats.mean(...)` instead of `statistics.mean(...)`.
