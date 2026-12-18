---
title: Paths with pathlib
kind: theory_practice
---
=== theory
`pathlib.Path` treats file and folder paths as objects with handy methods. Join parts with `/`, and read or write a whole file in one call, with no `open()` needed:

```python
from pathlib import Path

folder = Path("aquarium")
folder.mkdir(exist_ok=True)          # no error if it's already there
tank = folder / "reef.txt"
tank.write_text("Clownfish: 6\n")
print(tank.exists(), tank.read_text().strip())
```

Output:

```
True Clownfish: 6
```

A path knows the parts of its own name:

| Attribute | `Path("aquarium/reef.txt")` |
|---|---|
| `.name` | `reef.txt` |
| `.stem` | `reef` |
| `.suffix` | `.txt` |

`folder.glob("*.txt")` finds every matching file in a folder. The order isn't guaranteed, so wrap it in `sorted()` when order matters:

```python
for path in sorted(folder.glob("*.txt")):
    print(path.name)
```
=== task
The museum's `exhibits` folder holds one short description per exhibit:

```
exhibits/dinosaurs.txt   Bones from the Jurassic period
exhibits/oceans.txt      Life below the waves
exhibits/space.txt       Rockets and moon rocks
exhibits/notes.md        Staff only
```

Use `pathlib` only, no `open()`:

1. Write `list_topics(folder)` that takes a folder name (a string) and returns the **stems** of its `.txt` files, sorted alphabetically.
2. For each topic in `exhibits`, print `<topic>: <description>` (read the file and `strip()` it).
3. Create a folder `reports` with `mkdir(exist_ok=True)`, and write the topics into `reports/index.txt`, one per line.
4. Print `Index saved:` followed by whether `reports/index.txt` exists.

Expected output:

```
dinosaurs: Bones from the Jurassic period
oceans: Life below the waves
space: Rockets and moon rocks
Index saved: True
```
=== hint
`sorted(path.stem for path in Path(folder).glob("*.txt"))` lists the topics. Build each file's path with `Path("exhibits") / f"{topic}.txt"`.
=== setup
from pathlib import Path as _Path
_Path("exhibits").mkdir()
_Path("exhibits/dinosaurs.txt").write_text("Bones from the Jurassic period\n")
_Path("exhibits/oceans.txt").write_text("Life below the waves\n")
_Path("exhibits/space.txt").write_text("Rockets and moon rocks\n")
_Path("exhibits/notes.md").write_text("Staff only\n")
del _Path
=== starter
from pathlib import Path


def list_topics(folder):
    # Your code here
    return []


# Print each topic, then save reports/index.txt

=== solution
from pathlib import Path


def list_topics(folder):
    return sorted(path.stem for path in Path(folder).glob("*.txt"))


topics = list_topics("exhibits")
for topic in topics:
    description = (Path("exhibits") / f"{topic}.txt").read_text().strip()
    print(f"{topic}: {description}")

reports = Path("reports")
reports.mkdir(exist_ok=True)
index = reports / "index.txt"
index.write_text("\n".join(topics) + "\n")
print("Index saved:", index.exists())
=== tests
output | Prints each exhibit and the save check | dinosaurs: Bones from the Jurassic period\noceans: Life below the waves\nspace: Rockets and moon rocks\nIndex saved: True
expr | list_topics() returns sorted .txt stems for any folder | (lambda P: (P("wing").mkdir(exist_ok=True), (P("wing") / "masks.txt").write_text("a"), (P("wing") / "coins.txt").write_text("b"), (P("wing") / "map.csv").write_text("c"), list_topics("wing"))[-1])(__import__("pathlib").Path) == ["coins", "masks"]
expr | reports/index.txt lists the topics | __import__("pathlib").Path("reports/index.txt").read_text().split() == ["dinosaurs", "oceans", "space"]
code | Uses glob() and mkdir() | /\.glob\s*\([\s\S]*\.mkdir\s*\(|\.mkdir\s*\([\s\S]*\.glob\s*\(/
nocode | Uses pathlib instead of open() | /\bopen\s*\(/
=== quiz
? What does this print?
```python
from pathlib import Path
p = Path("tickets") / "march.csv"
print(p.stem, p.suffix)
```
- `march.csv .csv`
+ `march .csv`
- `tickets march`
> `.stem` is the file name without its extension, and `.suffix` is the extension, dot included.

? Why write `mkdir(exist_ok=True)`?
+ So it doesn't raise an error when the folder already exists
- So it also creates the files inside the folder
- So it deletes the old folder first
> Without `exist_ok=True`, `mkdir()` raises `FileExistsError` the second time it runs.

? Which line reads a whole file with `pathlib`?
- `Path("menu.txt").open()`
- `Path("menu.txt").text`
+ `Path("menu.txt").read_text()`
> `read_text()` opens, reads and closes the file in one call. Its partner `write_text()` does the same for writing.
