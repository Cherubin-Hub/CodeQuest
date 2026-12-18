---
title: Mastery Challenge
kind: mastery
---
=== theory
Space Station Kestrel writes every arrival into a plain-text log, and the commander wants a report. This is the classic data pipeline: **extract** the useful lines with a regular expression, **load** them into a SQLite table, then **query** the table for answers. Each stage is a small function with a clear input and output, so you can test them one at a time.
=== task
The log is in `log` (shown below). Only `DOCK` lines record an arrival. Ignore `UNDOCK` and `ALERT` lines. Watch out: `UNDOCK` contains the letters `DOCK`, and newer logs also add `crew=` to `UNDOCK` lines.

```
[08:15] DOCK ship=Comet-7 crew=4
[08:40] DOCK ship=Nova-2 crew=6
[09:05] UNDOCK ship=Comet-7
[09:30] DOCK ship=Comet-7 crew=3
[10:10] ALERT oxygen low
[10:45] DOCK ship=Orbit-9 crew=2
```

1. `parse_docks(text: str) -> list[tuple[str, str, int]]`: use `re` to return one `(time, ship, crew)` tuple per `DOCK` line, in order, with `crew` as an `int`. For example the first is `("08:15", "Comet-7", 4)`.
2. `build_db(rows: list[tuple[str, str, int]]) -> sqlite3.Connection`: create an in-memory database with a table `dockings (time TEXT, ship TEXT, crew INTEGER)`, insert the rows with `executemany` and `?` placeholders, and return the connection.
3. `ship_report(conn: sqlite3.Connection) -> list[tuple[str, int, int]]`: return `(ship, visits, total_crew)` for every ship, most visits first, ties sorted by ship name. This query does it:
   `SELECT ship, COUNT(*), SUM(crew) FROM dockings GROUP BY ship ORDER BY COUNT(*) DESC, ship`
4. Run the program in the starter. Expected output:

```
Arrivals: 4
Comet-7 | visits 2 | crew 7
Nova-2 | visits 1 | crew 6
Orbit-9 | visits 1 | crew 2
```
=== hint
Anchor the pattern on the closing bracket so `UNDOCK` can't match: `r"\[(\d\d:\d\d)\] DOCK ship=(\S+) crew=(\d+)"`, then use `re.findall` or `re.finditer`.
=== starter
import re
import sqlite3

log = """[08:15] DOCK ship=Comet-7 crew=4
[08:40] DOCK ship=Nova-2 crew=6
[09:05] UNDOCK ship=Comet-7
[09:30] DOCK ship=Comet-7 crew=3
[10:10] ALERT oxygen low
[10:45] DOCK ship=Orbit-9 crew=2"""


def parse_docks(text: str) -> list[tuple[str, str, int]]:
    # Your code here
    return []


def build_db(rows: list[tuple[str, str, int]]) -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    # Your code here
    return conn


def ship_report(conn: sqlite3.Connection) -> list[tuple[str, int, int]]:
    # Your code here
    return []


rows = parse_docks(log)
conn = build_db(rows)
print(f"Arrivals: {len(rows)}")
for ship, visits, crew in ship_report(conn):
    print(f"{ship} | visits {visits} | crew {crew}")
=== solution
import re
import sqlite3

log = """[08:15] DOCK ship=Comet-7 crew=4
[08:40] DOCK ship=Nova-2 crew=6
[09:05] UNDOCK ship=Comet-7
[09:30] DOCK ship=Comet-7 crew=3
[10:10] ALERT oxygen low
[10:45] DOCK ship=Orbit-9 crew=2"""

DOCK_LINE = re.compile(r"\[(\d\d:\d\d)\] DOCK ship=(\S+) crew=(\d+)")


def parse_docks(text: str) -> list[tuple[str, str, int]]:
    return [(time, ship, int(crew)) for time, ship, crew in DOCK_LINE.findall(text)]


def build_db(rows: list[tuple[str, str, int]]) -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE dockings (time TEXT, ship TEXT, crew INTEGER)")
    conn.executemany("INSERT INTO dockings VALUES (?, ?, ?)", rows)
    conn.commit()
    return conn


def ship_report(conn: sqlite3.Connection) -> list[tuple[str, int, int]]:
    return conn.execute(
        "SELECT ship, COUNT(*), SUM(crew) FROM dockings "
        "GROUP BY ship ORDER BY COUNT(*) DESC, ship"
    ).fetchall()


rows = parse_docks(log)
conn = build_db(rows)
print(f"Arrivals: {len(rows)}")
for ship, visits, crew in ship_report(conn):
    print(f"{ship} | visits {visits} | crew {crew}")
=== tests
expr | parse_docks() extracts only DOCK lines | parse_docks("[23:59] DOCK ship=Vega-1 crew=12\n[00:01] UNDOCK ship=Vega-1 crew=12\n[00:30] ALERT hull check") == [("23:59", "Vega-1", 12)]
expr | build_db() stores every row in dockings | build_db([("01:00", "Lyra", 3), ("02:00", "Lyra", 5)]).execute("SELECT COUNT(*), SUM(crew) FROM dockings").fetchone() == (2, 8)
expr | ship_report() ranks ships by visits, then by name | ship_report(build_db([("01:00", "Zeta", 1), ("02:00", "Atlas", 2), ("03:00", "Zeta", 4), ("04:00", "Mira", 3)])) == [("Zeta", 2, 5), ("Atlas", 1, 2), ("Mira", 1, 3)]
code | Uses ? placeholders | /\?\s*,\s*\?\s*,\s*\?/
output | Prints the docking report | Arrivals: 4\nComet-7 | visits 2 | crew 7\nNova-2 | visits 1 | crew 6\nOrbit-9 | visits 1 | crew 2
