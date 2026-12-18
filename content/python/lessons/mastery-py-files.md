---
title: Mastery Challenge
kind: mastery
---
=== theory
Saturday at the farmers' market is over, and every stall's sales ended up in one CSV file. One row was typed in a hurry and holds nonsense. Your job: read the CSV, skip the broken rows, total up each stall and save a JSON summary the market manager can open later. Reading, converting, handling errors and writing: the whole file toolkit in one go!
=== task
`sales.csv` looks like this:

```
stall,item,qty,price
Green Acres,tomatoes,10,2.50
Honey Hive,honey,4,8.00
Green Acres,lettuce,6,1.75
Bread Barn,sourdough,5,6.00
Bread Barn,rolls,lots,0.50
Honey Hive,beeswax,3,4.50
```

1. Write `summarize(filename)` that reads the CSV with `csv.DictReader` and returns a dict with three keys:
   - `"stalls"`: a dict of stall name to revenue (`qty * price`, summed and rounded to 2 decimals), in the order stalls first appear,
   - `"total"`: the revenue of all stalls, rounded to 2 decimals,
   - `"best_stall"`: the name of the stall with the highest revenue.
   Skip any row whose `qty` or `price` isn't a number (catch the `ValueError`).
2. Call `summarize("sales.csv")` and save the result to `summary.json` with `json.dump` and `indent=2`.
3. Print each stall's revenue, the total and the best stall, then `Saved summary.json`, exactly like this:

```
Green Acres: $35.50
Honey Hive: $45.50
Bread Barn: $30.00
Total: $111.00
Best stall: Honey Hive
Saved summary.json
```
=== hint
Use `int(row["qty"]) * float(row["price"])` inside `try`, and `revenue.get(stall, 0) + amount` to add up. `max(stalls, key=stalls.get)` finds the best stall.
=== setup
from pathlib import Path as _Path
_Path("sales.csv").write_text(
    "stall,item,qty,price\n"
    "Green Acres,tomatoes,10,2.50\n"
    "Honey Hive,honey,4,8.00\n"
    "Green Acres,lettuce,6,1.75\n"
    "Bread Barn,sourdough,5,6.00\n"
    "Bread Barn,rolls,lots,0.50\n"
    "Honey Hive,beeswax,3,4.50\n"
)
del _Path
=== starter
import csv
import json


def summarize(filename):
    # Your code here
    pass


# Summarize sales.csv, save summary.json and print the report

=== solution
import csv
import json


def summarize(filename):
    revenue = {}
    with open(filename, newline="") as f:
        for row in csv.DictReader(f):
            try:
                amount = int(row["qty"]) * float(row["price"])
            except ValueError:
                continue
            stall = row["stall"]
            revenue[stall] = revenue.get(stall, 0) + amount
    stalls = {stall: round(total, 2) for stall, total in revenue.items()}
    return {
        "stalls": stalls,
        "total": round(sum(stalls.values()), 2),
        "best_stall": max(stalls, key=stalls.get),
    }


summary = summarize("sales.csv")
with open("summary.json", "w") as f:
    json.dump(summary, f, indent=2)

for stall, amount in summary["stalls"].items():
    print(f"{stall}: ${amount:.2f}")
print(f"Total: ${summary['total']:.2f}")
print(f"Best stall: {summary['best_stall']}")
print("Saved summary.json")
=== tests
output | Prints the market report | Green Acres: $35.50\nHoney Hive: $45.50\nBread Barn: $30.00\nTotal: $111.00\nBest stall: Honey Hive\nSaved summary.json
expr | summary.json holds the summary | __import__("json").loads(open("summary.json").read()) == {"stalls": {"Green Acres": 35.5, "Honey Hive": 45.5, "Bread Barn": 30.0}, "total": 111.0, "best_stall": "Honey Hive"}
expr | summarize() works on any sales file and skips bad rows | (__import__("pathlib").Path("fair.csv").write_text("stall,item,qty,price\nAsh,jam,2,1.25\nBirch,pie,1,3\nAsh,figs,oops,9\nAsh,tea,1,x\n"), summarize("fair.csv"))[1] == {"stalls": {"Ash": 2.5, "Birch": 3.0}, "total": 5.5, "best_stall": "Birch"}
code | Reads with csv.DictReader | /DictReader\s*\(/
code | Saves with json.dump | /json\.dump\s*\(/
code | Catches ValueError | /except\s+ValueError/
