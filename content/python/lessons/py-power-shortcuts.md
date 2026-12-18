---
title: Powers and Shortcuts
kind: theory_practice
---
=== theory
`**` raises a number to a power:

```python
print(2 ** 3)    # 8   (2 * 2 * 2)
print(5 ** 2)    # 25
```

Games constantly update a value based on itself: add XP, lose health, double coins. Instead of writing `xp = xp + 50`, use a **shortcut operator**:

| Shortcut | Same as |
|----------|---------|
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 5` | `x = x * 5` |
| `x /= 5` | `x = x / 5` |

```python
health = 100
health -= 30
health += 10
print(health)    # 80
```

Remember: `/=` uses `/`, so the result becomes a float.
=== task
Update the hero's stats using shortcut operators and `**`:

1. Add `40` to `xp` with `+=`.
2. Subtract `25` from `health` with `-=`.
3. Double `coins` with `*=`.
4. Create `area` = `side` to the power of 2 (use `**`).
5. Print exactly:

```
140 75 60 9
```
=== hint
Each shortcut starts with the variable it changes: `xp ___ 40`. For the power, put `**` between `side` and `2`. Print the four values with commas.
=== starter
xp = 100
health = 100
coins = 30
side = 3
# Your code here
=== solution
xp = 100
health = 100
coins = 30
side = 3
xp += 40
health -= 25
coins *= 2
area = side ** 2
print(xp, health, coins, area)
=== tests
expr | Stats updated correctly | xp == 140 and health == 75 and coins == 60
expr | area is 9 | area == 9
code | Uses += -= and *= | /^(?=[\s\S]*\+=)(?=[\s\S]*-=)(?=[\s\S]*\*=)/
code | Uses ** for the power | /side\s*\*\*\s*2/
output | Prints the updated stats | 140 75 60 9
=== quiz
? What does this print?
```python
print(3 ** 2)
```
- `6`
+ `9`
- `5`
> `3 ** 2` means 3 multiplied by itself: `3 * 3`, which is 9. It isn't `3 * 2`.

? What does this print?
```python
stamina = 50
stamina -= 15
stamina += 5
print(stamina)
```
- `30`
- `50`
+ `40`
> 50 minus 15 is 35, and adding 5 gives 40. Each shortcut updates the value left by the line before.

? `water` holds `10`. What does it hold after `water /= 2`?
- `5`
+ `5.0`
- `20`
> `/=` divides with `/`, and `/` always gives a float.
