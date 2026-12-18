## Assigning
```python
hero = "Luna"     # create
coins = 50
coins = 75        # replace the value
```

## Types
| Type | Example |
|------|---------|
| `str` | `"hi"`, `'hi'` |
| `int` | `7`, `-3` |
| `float` | `2.5`, `10.0` |
| `bool` | `True`, `False` |
| `NoneType` | `None` |

## Strings
```python
full = "Kai" + " " + "Storm"   # join with +
len(full)                      # 9
```

## Numbers
```python
10 / 2      # 5.0  (/ always gives a float)
3 + 1.5     # 4.5
```

## Naming
- snake_case: `high_score`, `player_name`
- Letters, digits, `_`; no leading digit; no keywords
- Case sensitive: `score` != `Score`
- Constants in UPPER_CASE: `MAX_LEVEL = 50`

## None
```python
winner = None     # no value yet
```

## Reading errors
```
NameError: name 'scroe' is not defined (line 3)
```
Error type, then the message, then the line to look at. Python stops at that line, so fix one error at a time and run again.

| Error | Usual cause |
|-------|-------------|
| `NameError` | Typo in a name, or used before it's created |
| `TypeError` | Wrong kinds mixed, like `"Level " + 5` |
| `SyntaxError` | Missing closing quote or bracket |
