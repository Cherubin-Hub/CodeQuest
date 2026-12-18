---
title: Pattern Matching with re
kind: theory_practice
---
=== theory
String methods find exact text. **Regular expressions** find text by its *shape*: "three letters, a dash, then digits". Python's `re` module runs them. Write patterns as raw strings (`r"..."`) so backslashes stay as they are.

| Pattern | Matches |
|---|---|
| `\d` / `\d+` | one digit / one or more digits |
| `\w+` | a run of letters, digits or `_` |
| `[A-Z]{3}` | exactly three capital letters |
| `-?` | an optional dash |
| `( )` | a **group** you can pull out |

```python
import re

note = "Tank A7 at 24.5C, tank B2 at 26.0C"

print(re.findall(r"[A-Z]\d", note))              # ['A7', 'B2']

match = re.search(r"tank (\w+) at ([\d.]+)C", note)
if match:
    print(match.group(1), float(match.group(2)))  # B2 26.0

print(re.sub(r"\d+\.\d+C", "??", note))
# Tank A7 at ??, tank B2 at ??
```

- `re.search` returns the **first** match as a `Match` object, or `None`. Always check before using it.
- `match.group(0)` is the whole match; `group(1)`, `group(2)` are the parenthesised parts; `match.groups()` gives them all as a tuple.
- `re.findall` returns every match as a list of strings.
- `re.sub(pattern, replacement, text)` returns a new string with every match replaced.
=== task
The weather station logs look like this (the starter has them in `log`):

```
2026-03-01 STN-04 temp=12.5C wind=18kmh
2026-03-01 STN-11 temp=-3.0C wind=40kmh
2026-03-02 STN-04 temp=14.0C wind=9kmh
```

1. `station_ids(text: str) -> list[str]`: return every station ID (`STN-` followed by digits) in order, using `re.findall`.
2. `parse_reading(line: str) -> tuple[str, float] | None`: use `re.search` with **groups** to return `(station, temperature)`, for example `("STN-11", -3.0)`. Temperatures may be negative. Return `None` if the line doesn't contain a reading.
3. `hide_dates(text: str) -> str`: use `re.sub` to replace every date (`YYYY-MM-DD`) with `[date]`.
4. Run the program in the starter. Expected output:

```
['STN-04', 'STN-11', 'STN-04']
('STN-11', -3.0)
None
[date] STN-04 temp=12.5C wind=18kmh
```
=== hint
A pattern like `r"(STN-\d+) temp=(-?\d+\.\d+)C"` captures both parts. Convert the second group with `float()`.
=== starter
import re

log = """2026-03-01 STN-04 temp=12.5C wind=18kmh
2026-03-01 STN-11 temp=-3.0C wind=40kmh
2026-03-02 STN-04 temp=14.0C wind=9kmh"""


def station_ids(text: str) -> list[str]:
    # Your code here
    return []


def parse_reading(line: str) -> tuple[str, float] | None:
    # Your code here
    return None


def hide_dates(text: str) -> str:
    # Your code here
    return text


lines = log.splitlines()
print(station_ids(log))
print(parse_reading(lines[1]))
print(parse_reading("sensor offline"))
print(hide_dates(lines[0]))
=== solution
import re

log = """2026-03-01 STN-04 temp=12.5C wind=18kmh
2026-03-01 STN-11 temp=-3.0C wind=40kmh
2026-03-02 STN-04 temp=14.0C wind=9kmh"""


def station_ids(text: str) -> list[str]:
    return re.findall(r"STN-\d+", text)


def parse_reading(line: str) -> tuple[str, float] | None:
    match = re.search(r"(STN-\d+) temp=(-?\d+\.\d+)C", line)
    if match is None:
        return None
    return match.group(1), float(match.group(2))


def hide_dates(text: str) -> str:
    return re.sub(r"\d{4}-\d{2}-\d{2}", "[date]", text)


lines = log.splitlines()
print(station_ids(log))
print(parse_reading(lines[1]))
print(parse_reading("sensor offline"))
print(hide_dates(lines[0]))
=== tests
expr | station_ids() finds every station ID | station_ids("STN-7 ok, STN-123 late, STN- broken") == ["STN-7", "STN-123"] and station_ids("") == []
expr | parse_reading() returns the station and temperature | parse_reading("2027-01-09 STN-88 temp=-12.25C wind=3kmh") == ("STN-88", -12.25) and parse_reading("1999-05-05 STN-2 temp=30.0C wind=0kmh") == ("STN-2", 30.0)
expr | parse_reading() returns None without a reading | parse_reading("STN-04 maintenance day") is None
expr | hide_dates() replaces every date | hide_dates("From 2026-12-01 to 2027-01-15") == "From [date] to [date]"
code | Uses re.search, re.findall and re.sub | /re\.search\s*\([\s\S]*re\.sub\s*\(|re\.sub\s*\([\s\S]*re\.search\s*\(/
output | Prints the parsed log | ['STN-04', 'STN-11', 'STN-04']\n('STN-11', -3.0)\nNone\n[date] STN-04 temp=12.5C wind=18kmh
=== quiz
? What does this print?
```python
import re
print(re.findall(r"\d+", "Gate 4, row 12, seat 7"))
```
- `[4, 12, 7]`
+ `['4', '12', '7']`
- `['4']`
> `findall` returns every match as a **string**. Convert with `int()` if you need numbers.

? What does `re.search(r"pass=(\w+)", "user=kim")` return?
- An empty string
+ `None`
- It raises an error
> No match means `re.search` returns `None`, so check the result before calling `.group()`.

? What does this print?
```python
import re
m = re.search(r"(\w+)@(\w+)", "write to mira@reefmail today")
print(m.group(2))
```
- `mira@reefmail`
- `mira`
+ `reefmail`
> `group(1)` is the first parenthesised part (`mira`), `group(2)` the second (`reefmail`), and `group(0)` the whole match.
