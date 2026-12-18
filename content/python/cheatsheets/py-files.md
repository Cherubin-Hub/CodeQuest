## Writing text
```python
with open("log.txt", "w") as f:    # "w" creates or wipes the file
    f.write("Opened at 9:00\n")     # no automatic line break
with open("log.txt", "a") as f:    # "a" adds to the end
    f.write("Closed at 17:00\n")
```

## Reading text
```python
with open("log.txt") as f:          # default mode is "r"
    text = f.read()                 # whole file as one string

with open("log.txt") as f:
    for line in f:                  # one line at a time, "\n" included
        print(line.strip())
```

## Missing files
```python
try:
    with open("todo.txt") as f:
        todo = f.read()
except FileNotFoundError:
    todo = ""
```

## CSV
```python
import csv

with open("pets.csv", newline="") as f:
    for row in csv.DictReader(f):   # header line becomes the keys
        age = int(row["age"])       # values are always strings

with open("out.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "age"])
    writer.writeheader()
    writer.writerow({"name": "Biscuit", "age": 3})
```

## JSON files
```python
import json

with open("save.json", "w") as f:
    json.dump(data, f, indent=2)    # dump = to a file
with open("save.json") as f:
    data = json.load(f)             # load = from a file
```

## pathlib
```python
from pathlib import Path

folder = Path("notes")
folder.mkdir(exist_ok=True)
page = folder / "monday.txt"
page.write_text("Water the ferns\n")
page.read_text()                    # 'Water the ferns\n'
page.exists()                       # True
sorted(folder.glob("*.txt"))        # matching paths, in order
```

| Attribute | `Path("notes/monday.txt")` |
|---|---|
| `.name` | `monday.txt` |
| `.stem` | `monday` |
| `.suffix` | `.txt` |

## Modes
| Mode | Meaning |
|---|---|
| `"r"` | read (default); error if missing |
| `"w"` | write; creates or empties the file |
| `"a"` | append; creates or adds to the end |
