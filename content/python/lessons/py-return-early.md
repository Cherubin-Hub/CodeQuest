---
title: Returning Early
kind: theory_practice
---
=== theory
`return` ends a function **immediately**. You can use that to handle special cases first and get them out of the way — this is called an **early return** (or a *guard clause*).

```python
def ticket_price(age):
    if age < 0:
        return "invalid age"
    if age < 5:
        return 0
    return 12

print(ticket_price(3))    # 0
print(ticket_price(30))   # 12
```

When `age` is 3, the function returns `0` and never reaches the lines below. Only ages that pass every check reach the final `return`.

Early returns keep code flat and readable: no deep stacks of nested `if`/`else`, just "deal with the odd cases, then do the normal thing."
=== task
Write `can_enter(level, has_key)` for a dungeon door using early returns:

- if `level` is less than `5`, return `"Too weak"`
- if `has_key` is `False`, return `"Need a key"`
- otherwise return `"Door opens"`

Then print the result of `can_enter(3, True)`, `can_enter(8, False)` and `can_enter(8, True)`:

```
Too weak
Need a key
Door opens
```
=== hint
Two `if` checks, each with its own `return`, then a final `return "Door opens"` with no `else` needed.
=== starter
def can_enter(level, has_key):
    pass


# Your code here

=== solution
def can_enter(level, has_key):
    if level < 5:
        return "Too weak"
    if not has_key:
        return "Need a key"
    return "Door opens"


print(can_enter(3, True))
print(can_enter(8, False))
print(can_enter(8, True))
=== tests
code | Uses return at least three times | /return[\s\S]*return[\s\S]*return/
expr | Low level is rejected first | can_enter(4, True) == "Too weak" and can_enter(1, False) == "Too weak"
expr | Missing key is rejected | can_enter(5, False) == "Need a key"
expr | Strong player with key gets in | can_enter(5, True) == "Door opens" and can_enter(20, True) == "Door opens"
output | Prints the three results | Too weak\nNeed a key\nDoor opens
