---
title: CSV Files
kind: theory_practice
---
=== theory
CSV ("comma-separated values") files are tables in plain text, and spreadsheets export them all the time. The `csv` module reads and writes them correctly, even when a value contains a comma inside quotes.

`csv.DictReader` turns each row into a dict, using the first line as the keys:

```python
import csv

with open("rentals.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row["bike"], int(row["hours"]))
```

Every value arrives as a **string**, so convert numbers yourself. (`csv.reader` is the simpler cousin: it gives each row as a list, header included.)

To write, `csv.DictWriter` needs the column names. `writeheader()` writes the first line, and `writerow()` or `writerows()` add the data:

```python
with open("returns.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["bike", "hours"])
    writer.writeheader()
    writer.writerows([{"bike": "Comet", "hours": 2}])
```

Open CSV files with `newline=""`: the module handles line endings itself.
=== task
The coffee roaster tracks its beans in `beans.csv`:

```
bean,origin,kg
Sunrise,Ethiopia,12
Midnight,Colombia,7
Harvest,Kenya,3
Ember,Brazil,15
```

1. Write `low_stock(filename, limit)` that reads the file with `csv.DictReader` and returns a list of dicts `{"bean": <name>, "kg": <int>}` for every bean with **fewer** than `limit` kg, in file order.
2. Call `low_stock("beans.csv", 10)` and store the result in `restock`.
3. Write `restock` to `restock.csv` with `csv.DictWriter`, columns `bean` and `kg`, header first.
4. Print the bean names joined by `", "` after `Restock: `, then `Wrote <n> rows`.

Expected output:

```
Restock: Midnight, Harvest
Wrote 2 rows
```

`restock.csv` should then hold:

```
bean,kg
Midnight,7
Harvest,3
```
=== hint
Convert with `kg = int(row["kg"])` before comparing. For the file, `writer = csv.DictWriter(f, fieldnames=["bean", "kg"])`, then `writeheader()` and `writerows(restock)`.
=== setup
from pathlib import Path as _Path
_Path("beans.csv").write_text("bean,origin,kg\nSunrise,Ethiopia,12\nMidnight,Colombia,7\nHarvest,Kenya,3\nEmber,Brazil,15\n")
del _Path
=== starter
import csv


def low_stock(filename, limit):
    # Your code here
    return []


restock = low_stock("beans.csv", 10)

# Write restock.csv, then print the two lines

=== solution
import csv


def low_stock(filename, limit):
    result = []
    with open(filename, newline="") as f:
        for row in csv.DictReader(f):
            kg = int(row["kg"])
            if kg < limit:
                result.append({"bean": row["bean"], "kg": kg})
    return result


restock = low_stock("beans.csv", 10)

with open("restock.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["bean", "kg"])
    writer.writeheader()
    writer.writerows(restock)

names = [item["bean"] for item in restock]
print(f"Restock: {', '.join(names)}")
print(f"Wrote {len(restock)} rows")
=== tests
output | Prints the restock list and row count | Restock: Midnight, Harvest\nWrote 2 rows
expr | low_stock() works on any bean file | (__import__("pathlib").Path("shelf.csv").write_text("bean,origin,kg\nDawn,Peru,5\nDusk,Java,20\nFog,Laos,1\n"), low_stock("shelf.csv", 6))[1] == [{"bean": "Dawn", "kg": 5}, {"bean": "Fog", "kg": 1}]
expr | restock.csv holds the header and two rows | open("restock.csv").read().splitlines() == ["bean,kg", "Midnight,7", "Harvest,3"]
code | Reads with csv.DictReader | /DictReader\s*\(/
code | Writes with csv.DictWriter and a header | /DictWriter\s*\([\s\S]*writeheader\s*\(/
=== quiz
? `scores.csv` has the header `name,points` and the row `Kai,40`. What does this print?
```python
import csv
with open("scores.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row["points"] * 2)
```
- `80`
+ `4040`
- An error
> CSV values are always strings, so `"40" * 2` repeats the text. Convert with `int(row["points"])` first.

? What does `csv.reader` give you for each row, compared with `csv.DictReader`?
+ A list of strings, and the header line is just the first row
- A dict, exactly like `DictReader`
- A single string with the commas still in it
> `csv.reader` yields plain lists, so you index by position. `DictReader` uses the header to build dicts.

? What does `writer.writeheader()` do on a `DictWriter`?
- It reads the header from an existing file
+ It writes the `fieldnames` as the first line of the file
- It sorts the columns alphabetically
> `writeheader()` writes the column names you gave in `fieldnames`, so the file starts with a proper header row.
