---
title: Comparison Operators
kind: theory_practice
---
=== theory
Comparisons ask a yes/no question, and the answer is a boolean: `True` or `False`.

| Operator | Question |
|----------|----------|
| `==` | equal to? |
| `!=` | not equal to? |
| `>` / `<` | greater / less than? |
| `>=` / `<=` | greater or equal / less or equal? |

```python
score = 85
print(score >= 80)      # True
print(score == 100)     # False
can_enter = score > 50
print(can_enter)        # True
```

Don't mix up `=` and `==`! A single `=` **stores** a value; a double `==` **compares** two values.

Strings can be compared too: `"cat" == "cat"` is `True`, but `"Cat" == "cat"` is `False` because capital letters count.
=== task
A theme park ride has a height limit.

1. Create `can_ride`: is `height` greater than or equal to `min_height`?
2. Create `is_vip`: is `ticket` equal to `"gold"`?
3. Print both on one line.

Expected output:

```
True False
```
=== hint
`can_ride = height >= min_height`
=== starter
height = 132
min_height = 120
ticket = "silver"
# Your code here
=== solution
height = 132
min_height = 120
ticket = "silver"
can_ride = height >= min_height
is_vip = ticket == "gold"
print(can_ride, is_vip)
=== tests
expr | can_ride is True | can_ride is True
expr | is_vip is False | is_vip is False
code | Uses >= and == | />=[\s\S]*==|==[\s\S]*>=/
nocode | Doesn't hard-code booleans | /(can_ride|is_vip)\s*=\s*(True|False)\b/
output | Prints both results | True False
