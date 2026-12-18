---
title: Reading Files
kind: theory_practice
---
=== theory
Open a file without a mode (or with `"r"`) to **read** it. `read()` gives you the whole file as one string:

```python
with open("menu.txt") as f:
    text = f.read()
```

More often you want one line at a time. Loop straight over the file:

```python
with open("menu.txt") as f:
    for line in f:
        print(line.strip())
```

Each `line` still ends with its `\n`, so `strip()` removes it (and any stray spaces). Without it, `print()` would add a second line break and you'd see blank lines.

If the file doesn't exist, `open()` raises `FileNotFoundError`. Catch it when a missing file is something your program can recover from:

```python
try:
    with open("wishlist.txt") as f:
        wishes = f.read()
except FileNotFoundError:
    wishes = ""
```
=== task
The ranger station keeps its trails in `trails.txt`. Each line is a trail name and a distance in km, separated by a comma:

```
Fox Ridge,5.2
Pine Loop,3.8
Eagle Peak,9.1
```

1. Write `load_trails(filename)` that reads the file line by line and returns a list of `(name, km)` tuples, with `km` converted to a `float`. Use `strip()` and `split(",")`.
2. If the file doesn't exist, `load_trails` returns an empty list `[]` (catch `FileNotFoundError`).
3. Load `trails.txt`, print each trail as `<name>: <km> km`, then the total distance with one decimal, then `Missing file:` followed by the result of `load_trails("missing.txt")`.

Expected output:

```
Fox Ridge: 5.2 km
Pine Loop: 3.8 km
Eagle Peak: 9.1 km
Total: 18.1 km
Missing file: []
```
=== hint
Inside `for line in f:`, unpack `name, km = line.strip().split(",")` and append `(name, float(km))`. Put the whole `with` block inside `try`.
=== setup
from pathlib import Path as _Path
_Path("trails.txt").write_text("Fox Ridge,5.2\nPine Loop,3.8\nEagle Peak,9.1\n")
del _Path
=== starter
def load_trails(filename):
    # Your code here
    return []


trails = load_trails("trails.txt")
# Print each trail, the total and the missing-file result

=== solution
def load_trails(filename):
    trails = []
    try:
        with open(filename) as f:
            for line in f:
                name, km = line.strip().split(",")
                trails.append((name, float(km)))
    except FileNotFoundError:
        return []
    return trails


trails = load_trails("trails.txt")
for name, km in trails:
    print(f"{name}: {km} km")
total = sum(km for name, km in trails)
print(f"Total: {total:.1f} km")
print("Missing file:", load_trails("missing.txt"))
=== tests
output | Prints the trails, the total and the missing file | Fox Ridge: 5.2 km\nPine Loop: 3.8 km\nEagle Peak: 9.1 km\nTotal: 18.1 km\nMissing file: []
expr | load_trails() reads any trail file | (__import__("pathlib").Path("hills.txt").write_text("Owl Path,1.5\nMoss Hill,2\n"), load_trails("hills.txt"))[1] == [("Owl Path", 1.5), ("Moss Hill", 2.0)]
expr | A missing file gives an empty list | load_trails("no_such_file.txt") == []
code | Catches FileNotFoundError | /except\s+FileNotFoundError/
code | Opens the file with with | /\bwith\s+open\(/
=== quiz
? `pets.txt` contains the text `"cat\ndog\n"`. What does this print?
```python
with open("pets.txt") as f:
    for line in f:
        print(len(line))
```
- `3` and `3`
+ `4` and `4`
- `7`
> Looping gives one line at a time, and each line keeps its `\n`, so `"cat\n"` has 4 characters. `strip()` would bring it back to 3.

? What does `f.read()` return?
- A list with one string per line
+ The whole file as a single string
- Only the first line
> `read()` returns everything at once. Loop over the file (or use `splitlines()` on the text) to work line by line.

? Which exception does `open("ghost.txt")` raise when the file doesn't exist?
- `KeyError`
- `ValueError`
+ `FileNotFoundError`
> A missing file raises `FileNotFoundError`, which you can catch with `except FileNotFoundError:`.
