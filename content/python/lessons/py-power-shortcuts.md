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
`xp += 40`, then `print(xp, health, coins, area)`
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
