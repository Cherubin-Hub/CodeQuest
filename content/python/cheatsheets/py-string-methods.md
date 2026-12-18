## Strings never change
```python
drink = "chai"
drink.upper()          # returns "CHAI", drink is still "chai"
drink = drink.upper()  # keep the result by storing it
```

## Letter case
| Method | `"rAiNy day"` gives |
|---|---|
| `upper()` | `"RAINY DAY"` |
| `lower()` | `"rainy day"` |
| `title()` | `"Rainy Day"` |
| `capitalize()` | `"Rainy day"` |

## Cleaning
```python
"  fern \n".strip()           # 'fern'  (both ends)
"  fern ".lstrip()            # 'fern ' (left end only)
"  fern ".rstrip()            # '  fern' (right end only)
"**NEW**".strip("*")          # 'NEW'
"3/4/26".replace("/", "-")    # '3-4-26' (every match)
"$5,50".replace("$", "").replace(",", ".")   # '5.50'
```

## Splitting and joining
```python
"a  b   c".split()            # ['a', 'b', 'c']
"x,y,z".split(",")            # ['x', 'y', 'z']
" | ".join(["x", "y", "z"])   # 'x | y | z' (strings only)
" ".join(messy.split())       # squash extra spaces
```

## Searching
```python
"canoe".find("no")            # 2
"canoe".find("q")             # -1 (not found)
"lollipop".count("l")         # 3
"report.csv".endswith(".csv") # True
"TKT-88".startswith("TKT")    # True
```

## Checking content
| Method | `True` when every character is... |
|---|---|
| `isdigit()` | a digit (`"-3"` and `"2.5"` fail) |
| `isalpha()` | a letter |
| `isalnum()` | a letter or digit |
| `isspace()` | whitespace |

All four return `False` for an empty string `""`.

## Format specs
```python
f"{'ok':<6}|"      # 'ok    |'  left
f"{'ok':>6}|"      # '    ok|'  right
f"{'ok':^6}|"      # '  ok  |'  center
f"{'ok':*^8}"      # '***ok***' fill
f"{9876543:,}"     # '9,876,543'
f"{0.375:.0%}"     # '38%'
f"{1234.5:>10,.2f}"  # '  1,234.50'
```
