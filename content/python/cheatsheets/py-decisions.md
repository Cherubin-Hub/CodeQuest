## if / else
```python
if hp > 0:
    print("Still standing!")
else:
    print("Game over")
```
Colon `:` at the end of the line, branch code indented 4 spaces.

## elif
```python
if xp >= 2000:
    rank = "Gold"
elif xp >= 1000:
    rank = "Silver"
else:
    rank = "Rookie"
```
Checked top to bottom: only the first `True` branch runs. Strictest check first.

## Nested if
```python
if has_key:
    if level >= 5:
        print("Door opens")
    else:
        print("Too weak")
```

## match / case
```python
match choice:
    case "tea" | "coffee":   # | means "or"
        print("Hot drink")
    case "juice":
        print("Cold drink")
    case _:                  # catch-all, put it last
        print("Unknown")
```

## Common mistakes
- Missing `:` after `if`, `elif`, `else`, `case` → `SyntaxError`
- Wrong or missing indentation → `IndentationError`
- `=` assigns, `==` compares
