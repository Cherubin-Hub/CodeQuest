---
title: Skipping with continue
kind: theory_practice
---
=== theory
`continue` skips the **rest of the current round** and jumps straight to the next one. The loop itself keeps going.

```python
for level in range(1, 6):
    if level == 3:
        continue        # level 3 is locked
    print(f"Playing level {level}")
```

Output: levels 1, 2, 4 and 5. When `level` is 3, the `print()` is skipped.

| Keyword | What happens |
|---|---|
| `break` | leave the loop completely |
| `continue` | skip to the next round |

`continue` is a neat way to filter out values you don't care about without nesting the rest of your code inside an `if`.
=== task
Print the numbers from `1` to `15` that are **not** multiples of `4`, all on one line separated by spaces. Use `continue` to skip the multiples of 4, and `print(n, end=" ")` to stay on one line.

Expected output:

```
1 2 3 5 6 7 9 10 11 13 14 15
```
=== hint
`if n % 4 == 0: continue` at the top of the loop body, then `print(n, end=" ")`.
=== starter
for n in range(1, 16):
    # Your code here
    pass

=== solution
for n in range(1, 16):
    if n % 4 == 0:
        continue
    print(n, end=" ")
=== tests
code | Uses continue | /\bcontinue\b/
code | Uses end= in print | /end\s*=/
output | Prints numbers without multiples of 4 | 1 2 3 5 6 7 9 10 11 13 14 15
