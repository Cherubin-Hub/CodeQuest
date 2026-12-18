---
title: Recap: Simple Logic
kind: mastery
---
=== theory
Logic recap:

- `and` needs both sides `True`, `or` needs one, `not` flips.
- Falsy values: `False`, `0`, `""`, `None`. Everything else is truthy; check with `bool()`.
- Chain comparisons: `1 <= x <= 5`.
- `in` / `not in` look for text inside a string.

Let's use them all to guard a guild hall!
=== task
A visitor may join the guild if **all** of these hold:

- their `level` is from 5 to 50 (use a chained comparison),
- their `name` is not empty (use `bool()`),
- `"bot"` is **not in** their name (ignore case with `.lower()`).

1. Create `level_ok`, `name_ok` and `not_bot` for the three checks.
2. Create `can_join` combining them with `and`.
3. Create `gets_badge` that is `True` if `can_join` **or** `is_founder`.
4. Print exactly:

```
Level OK: True
Name OK: True
Not a bot: True
Can join: True
Badge: True
```
=== hint
For `not_bot`, lowercase `name` with `.lower()` first, then use `not in` to check for `"bot"`.
=== starter
level = 23
name = "Captain Nova"
is_founder = False
# Your code here
=== solution
level = 23
name = "Captain Nova"
is_founder = False
level_ok = 5 <= level <= 50
name_ok = bool(name)
not_bot = "bot" not in name.lower()
can_join = level_ok and name_ok and not_bot
gets_badge = can_join or is_founder
print(f"Level OK: {level_ok}")
print(f"Name OK: {name_ok}")
print(f"Not a bot: {not_bot}")
print(f"Can join: {can_join}")
print(f"Badge: {gets_badge}")
=== tests
code | Uses a chained comparison | /5\s*<=\s*level\s*<=\s*50|50\s*>=\s*level\s*>=\s*5/
code | Uses bool(), not in and .lower() | /^(?=[\s\S]*bool\s*\()(?=[\s\S]*not\s+in)(?=[\s\S]*\.lower\s*\()/
expr | Checks are correct | level_ok is True and name_ok is True and not_bot is True
expr | can_join and gets_badge are True | can_join is True and gets_badge is True
nocode | Calculates the answers instead of typing True or False | /(level_ok|name_ok|not_bot|can_join|gets_badge)\s*=\s*(True|False)\b/
output | Prints the summary | Level OK: True\nName OK: True\nNot a bot: True\nCan join: True\nBadge: True
