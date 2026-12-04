---
title: None
kind: theory_practice
---
=== theory
Sometimes a variable has **no value yet**. Python has a special value for that: `None`.

```python
winner = None          # the race hasn't finished
print(winner)          # None
winner = "Zara"
print(winner)          # Zara
```

`None` means "nothing here (on purpose)". It's not `0`, not an empty string `""`, and not `False`: it's its own thing.

Like `True` and `False`, it starts with a **capital letter** and has **no quotes**. `"None"` would just be a four-letter string.

You'll often use `None` as a placeholder: create the variable early, then fill in the real value later once you know it.
=== task
1. Create `boss_defeated_by` set to `None` and print it.
2. Then set `boss_defeated_by` to `"Ollie"` and print it again.

Expected output:

```
None
Ollie
```
=== hint
`boss_defeated_by = None` (capital N, no quotes).
=== starter
# Your code here
=== solution
boss_defeated_by = None
print(boss_defeated_by)
boss_defeated_by = "Ollie"
print(boss_defeated_by)
=== tests
code | Starts as None | /boss_defeated_by\s*=\s*None\b/
nocode | None is not in quotes | /["']None["']/
expr | Ends as "Ollie" | boss_defeated_by == "Ollie"
output | Prints None then Ollie | None\nOllie
