---
title: elif for More Choices
kind: theory_practice
---
=== theory
What if there are more than two possibilities? Use `elif` (short for "else if") to check another condition. Python tests the conditions from top to bottom and runs **only the first** branch that is `True`. The `else` at the end catches everything that is left.

```python
temperature = 68

if temperature >= 85:
    drink = "iced lemonade"
elif temperature >= 60:
    drink = "cold brew"
else:
    drink = "hot cocoa"

print(f"Today's drink: {drink}")  # Today's drink: cold brew
```

`68` is not `>= 85`, so Python moves on. It *is* `>= 60`, so `drink` becomes `"cold brew"` and the rest is skipped.

Order matters: put the strictest check first. If `>= 60` came first, a scorching 95 degrees would also get cold brew!
=== task
The variable `xp` is `1350`. Create a variable `rank` using `if`/`elif`/`else`:

| xp | rank |
|---|---|
| 2000 or more | `Gold` |
| 1000 or more | `Silver` |
| 500 or more | `Bronze` |
| anything else | `Rookie` |

Then print `Rank: ` followed by the rank. Expected output:

```
Rank: Silver
```
=== hint
Check `xp >= 2000` first, then `elif xp >= 1000:`, and so on. Print with `f"Rank: {rank}"`.
=== starter
xp = 1350

# Your code here
=== solution
xp = 1350

if xp >= 2000:
    rank = "Gold"
elif xp >= 1000:
    rank = "Silver"
elif xp >= 500:
    rank = "Bronze"
else:
    rank = "Rookie"

print(f"Rank: {rank}")
=== tests
code | Uses elif | /\belif\b/
code | Has an else branch | /\belse\s*:/
expr | rank is Silver | rank == "Silver"
output | Prints the rank | Rank: Silver
