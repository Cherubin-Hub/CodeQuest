---
title: Logical Operators
kind: theory_practice
---
=== theory
Logical operators combine booleans into one answer. Python uses plain English words:

| Operator | `True` when... |
|----------|----------------|
| `a and b` | **both** sides are `True` |
| `a or b` | **at least one** side is `True` |
| `not a` | `a` is `False` (it flips the value) |

```python
has_ticket = True
has_popcorn = False
print(has_ticket and has_popcorn)   # False
print(has_ticket or has_popcorn)    # True
print(not has_popcorn)              # True
```

You can combine them with comparisons:

```python
level = 8
coins = 40
can_buy_sword = level >= 5 and coins >= 30   # True
```

`not` is applied first, then `and`, then `or`. When in doubt, add parentheses to make your meaning clear.
=== task
A player may enter the secret dungeon if they have the key **and** are at least level 10. They get a warning if they are **not** at full health.

1. Create `can_enter` using `and` with `has_key` and a comparison on `level`.
2. Create `needs_potion` using `not` with `full_health`.
3. Create `can_party` that is `True` if `has_friend` **or** `has_pet`.
4. Print all three on one line.

Expected output:

```
True True True
```
=== hint
Fill in the blank in `can_enter = has_key and ___` with a comparison on `level`. For `needs_potion`, put `not` in front of `full_health`.
=== starter
has_key = True
level = 12
full_health = False
has_friend = False
has_pet = True
# Your code here
=== solution
has_key = True
level = 12
full_health = False
has_friend = False
has_pet = True
can_enter = has_key and level >= 10
needs_potion = not full_health
can_party = has_friend or has_pet
print(can_enter, needs_potion, can_party)
=== tests
code | Uses and, or and not | /^(?=[\s\S]*\band\b)(?=[\s\S]*\bor\b)(?=[\s\S]*\bnot\b)/
code | can_enter checks level | /can_enter\s*=.*(level\s*>=\s*10|10\s*<=\s*level|level\s*>\s*9|9\s*<\s*level)/
expr | All three are True | can_enter is True and needs_potion is True and can_party is True
nocode | Calculates the answers instead of typing True or False | /(can_enter|needs_potion|can_party)\s*=\s*(True|False)\b/
output | Prints the results | True True True
=== quiz
? What does this print?
```python
has_tent = False
has_map = True
print(has_tent or has_map, has_tent and has_map)
```
- `False True`
+ `True False`
- `True True`
- `False False`
> `or` needs just one `True` side, so it gives `True`. `and` needs both, and `has_tent` is `False`, so it gives `False`.

? When is `a and b` equal to `True`?
+ Only when `a` and `b` are both `True`
- When at least one of them is `True`
- When both of them are `False`
> `and` is strict: every side must be `True`. "At least one" describes `or`.

? What does this print?
```python
rested = False
print(not rested)
```
- `False`
- `not False`
+ `True`
> `not` flips a boolean, so `not False` becomes `True`.
