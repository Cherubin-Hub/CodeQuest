---
title: elif for More Choices
kind: theory_practice
---
=== theory
What if there are more than two possibilities? Use `elif` (short for "else if") to check another condition. Python tests the conditions from top to bottom and runs **only the first** branch that is `True`. The `else` at the end catches everything that is left.

```python
temperature = 20  # degrees Celsius

if temperature >= 30:
    drink = "iced lemonade"
elif temperature >= 15:
    drink = "cold brew"
else:
    drink = "hot cocoa"

print(f"Today's drink: {drink}")  # Today's drink: cold brew
```

`20` is not `>= 30`, so Python moves on. It *is* `>= 15`, so `drink` becomes `"cold brew"` and the rest is skipped.

Order matters: put the strictest check first. If `>= 15` came first, a scorching 35 degrees would also get cold brew!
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
Start with the biggest number (`2000`), then check the smaller ones in order with `elif`, and let `else` catch the rest. Each branch only sets `rank`; print once at the end.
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
=== quiz
? What does this print?
```python
score = 75
if score >= 50:
    print("Pass")
elif score >= 70:
    print("Merit")
else:
    print("Try again")
```
+ `Pass`
- `Merit`
- `Pass` and then `Merit`
- `Try again`
> Only the first `True` branch runs. `75 >= 50` is already `True`, so Python never reaches the merit check. That's why the strictest check should come first.

? When does the `else` branch run?
- Always, after the other branches
+ Only when none of the conditions above it are `True`
- Only when the first condition is `False`
> `else` catches whatever is left: it runs when the `if` and every `elif` were all `False`.

? What does this print?
```python
temperature = 15
if temperature >= 30:
    print("Shorts")
elif temperature >= 15:
    print("T-shirt")
else:
    print("Jacket")
```
- `Shorts`
+ `T-shirt`
- `Jacket`
> `>=` means "more than or equal to", so `15 >= 15` is `True`.
