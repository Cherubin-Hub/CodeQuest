---
title: Storing Data with sqlite3
kind: theory_practice
---
=== theory
`sqlite3` is a complete database that ships with Python. Connect to `":memory:"` for a throwaway database, or to a file name like `"shop.db"` to keep it. You talk to it in **SQL**, passed as strings.

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE plants (name TEXT, shelf TEXT, price REAL)")

stock = [("Fern", "A", 12.0), ("Cactus", "B", 6.5), ("Ivy", "A", 8.0)]
conn.executemany("INSERT INTO plants VALUES (?, ?, ?)", stock)
conn.commit()

rows = conn.execute(
    "SELECT name FROM plants WHERE shelf = ? ORDER BY name", ("A",)
).fetchall()
print(rows)                                   # [('Fern',), ('Ivy',)]

total = conn.execute("SELECT SUM(price) FROM plants").fetchone()[0]
print(total)                                  # 26.5
```

- `execute` runs one statement; `executemany` runs it once per tuple.
- `fetchall()` returns a list of row tuples; `fetchone()` returns one row (or `None`).
- `COUNT(*)`, `SUM(col)` and `GROUP BY col` summarise rows; `ORDER BY` sorts them.
- **Always use `?` placeholders** for values, passed as a tuple. Never build SQL with f-strings: a value like `"x'; DROP TABLE plants; --"` could rewrite your query. That attack is called **SQL injection**.
=== task
Store a music festival lineup in SQLite.

1. Create an in-memory connection called `conn`.
2. Create a table `acts` with the columns `name TEXT`, `stage TEXT` and `minutes INTEGER`.
3. Insert every tuple from `lineup` with `executemany` and `?` placeholders, then `commit()`.
4. `acts_on(conn: sqlite3.Connection, stage: str) -> list[str]`: return the names of the acts on `stage`, sorted by name, using a `?` placeholder.
5. `stage_minutes(conn: sqlite3.Connection, stage: str) -> int`: return the total `minutes` on `stage` (use `SUM`). If the stage has no acts, return `0`.
6. Run the program in the starter. Expected output:

```
Main: ['Neon Owls', 'The Tidepools']
Forest: ['Moss and Mist']
Main minutes: 105
Moon minutes: 0
```
=== hint
`fetchall()` gives one-item tuples like `('Neon Owls',)`. Take `row[0]` from each. `SUM` returns `None` when no rows match, so `or 0` helps.
=== starter
import sqlite3

lineup = [
    ("The Tidepools", "Main", 60),
    ("Moss and Mist", "Forest", 40),
    ("Neon Owls", "Main", 45),
    ("Static Bloom", "Tent", 30),
]

# 1-3. Create conn, the acts table and insert the lineup
conn = None  # replace None with an in-memory connection


def acts_on(conn: sqlite3.Connection, stage: str) -> list[str]:
    # Your code here
    return []


def stage_minutes(conn: sqlite3.Connection, stage: str) -> int:
    # Your code here
    return 0


print(f"Main: {acts_on(conn, 'Main')}")
print(f"Forest: {acts_on(conn, 'Forest')}")
print(f"Main minutes: {stage_minutes(conn, 'Main')}")
print(f"Moon minutes: {stage_minutes(conn, 'Moon')}")
=== solution
import sqlite3

lineup = [
    ("The Tidepools", "Main", 60),
    ("Moss and Mist", "Forest", 40),
    ("Neon Owls", "Main", 45),
    ("Static Bloom", "Tent", 30),
]

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE acts (name TEXT, stage TEXT, minutes INTEGER)")
conn.executemany("INSERT INTO acts VALUES (?, ?, ?)", lineup)
conn.commit()


def acts_on(conn: sqlite3.Connection, stage: str) -> list[str]:
    rows = conn.execute(
        "SELECT name FROM acts WHERE stage = ? ORDER BY name", (stage,)
    ).fetchall()
    return [row[0] for row in rows]


def stage_minutes(conn: sqlite3.Connection, stage: str) -> int:
    total = conn.execute(
        "SELECT SUM(minutes) FROM acts WHERE stage = ?", (stage,)
    ).fetchone()[0]
    return total or 0


print(f"Main: {acts_on(conn, 'Main')}")
print(f"Forest: {acts_on(conn, 'Forest')}")
print(f"Main minutes: {stage_minutes(conn, 'Main')}")
print(f"Moon minutes: {stage_minutes(conn, 'Moon')}")
=== tests
expr | The acts table holds the whole lineup | conn.execute("SELECT COUNT(*) FROM acts").fetchone()[0] == 4
expr | acts_on() reads from the database, sorted by name | (conn.execute("INSERT INTO acts VALUES (?, ?, ?)", ("Aurora Kite", "Tent", 20)), acts_on(conn, "Tent"))[1] == ["Aurora Kite", "Static Bloom"]
expr | stage_minutes() sums the stage's minutes | stage_minutes(conn, "Tent") == 50 and stage_minutes(conn, "Nowhere") == 0
code | Uses ? placeholders | /executemany\s*\([\s\S]*\?/
nocode | Doesn't build SQL with f-strings | /execute(many)?\s*\(\s*f["']/
output | Prints the lineup report | Main: ['Neon Owls', 'The Tidepools']\nForest: ['Moss and Mist']\nMain minutes: 105\nMoon minutes: 0
=== quiz
? Which line safely looks up a plant by a name the user typed?
- `conn.execute(f"SELECT * FROM plants WHERE name = '{name}'")`
+ `conn.execute("SELECT * FROM plants WHERE name = ?", (name,))`
- `conn.execute("SELECT * FROM plants WHERE name = " + name)`
> Placeholders send the value separately from the SQL, so it can never change the query. The other two are open to SQL injection.

? What does `fetchall()` return for a query that selects one column?
- A list of strings
+ A list of one-item tuples, like `[('Fern',), ('Ivy',)]`
- A single tuple of all the values
> Every row is a tuple, even with one column. Use `[row[0] for row in rows]` to unwrap them.

? Why is the second argument written `(stage,)` and not `(stage)`?
- The comma makes the query run faster
+ Without the comma it's just a string in brackets, not a one-item tuple
- SQLite needs every value to end with a comma
> `(stage)` is the same as `stage`. The trailing comma makes a tuple, which is what `execute` expects for the values.
