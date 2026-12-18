## Regex building blocks
| Pattern | Matches |
|---|---|
| `\d` `\w` `\s` | a digit, a word character, whitespace |
| `\S` | anything except whitespace |
| `+` `*` `?` | one or more, zero or more, optional |
| `{4}` `{2,3}` | exactly 4, between 2 and 3 |
| `[A-Z]` `[^,]` | one of these, anything but a comma |
| `( )` | a group to pull out |
| `^` `$` `\b` | start, end, word boundary |

## The re module
```python
import re
re.search(r"STN-(\d+)", line)       # first Match or None
m.group(0), m.group(1), m.groups()  # whole match, first group, all groups
re.findall(r"\d+", text)            # ['4', '12']; tuples when there are groups
re.sub(r"\d{4}-\d{2}-\d{2}", "[date]", text)
DOCK = re.compile(r"\] DOCK ship=(\S+)")   # reuse a pattern
DOCK.findall(log)
```
Always use raw strings `r"..."` and check `if m:` before `m.group()`.

## sqlite3
```python
import sqlite3
conn = sqlite3.connect(":memory:")          # or "shop.db"
conn.execute("CREATE TABLE acts (name TEXT, stage TEXT, minutes INTEGER)")
conn.executemany("INSERT INTO acts VALUES (?, ?, ?)", rows)
conn.commit()

conn.execute("SELECT name FROM acts WHERE stage = ?", (stage,)).fetchall()
conn.execute("SELECT SUM(minutes) FROM acts").fetchone()[0]
```

## Handy SQL
| SQL | Does |
|---|---|
| `WHERE stage = ?` | filter rows |
| `ORDER BY minutes DESC, name` | sort |
| `COUNT(*)`, `SUM(col)` | summarise |
| `GROUP BY ship` | one result row per ship |

Never put values into SQL with f-strings: use `?` placeholders.

## Dataclasses and JSON
```python
import json
from dataclasses import asdict

text = json.dumps([asdict(t) for t in trails])      # save
trails = [Trail.from_dict(d) for d in json.loads(text)]   # load
```

## Validate on the way in
```python
@dataclass
class Trail:
    name: str
    km: float

    def __post_init__(self) -> None:
        if self.km <= 0:
            raise ValueError("km must be positive")

    @classmethod
    def from_dict(cls, data: dict) -> "Trail":
        if "km" not in data:
            raise ValueError("missing key: km")
        return cls(data["name"], float(data["km"]))
```
