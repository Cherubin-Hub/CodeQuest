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

You'll also see `pass` in starters: it means "do nothing". It just holds a spot where code must go until you write it.
=== task
Print the numbers from `1` to `15` that are **not** multiples of `4`, all on one line separated by spaces. Use `continue` to skip the multiples of 4, and `print(n, end=" ")` to stay on one line.

The starter has `pass` inside the loop. `pass` means do nothing; it just holds the spot until you write code. Replace it with your code.

Expected output:

```
1 2 3 5 6 7 9 10 11 13 14 15
```
=== hint
At the top of the loop body, use `%` to spot a multiple of 4 and `continue` when you find one. The `print()` goes after that check, so skipped numbers never reach it.
=== starter
for n in range(1, 16):
    pass  # placeholder: replace this with your code

=== solution
for n in range(1, 16):
    if n % 4 == 0:
        continue
    print(n, end=" ")
=== tests
code | Uses continue | /\bcontinue\b/
code | Uses end= in print | /end\s*=/
output | Prints numbers without multiples of 4 | 1 2 3 5 6 7 9 10 11 13 14 15
=== quiz
? What does this print?
```python
for n in range(1, 5):
    if n == 2:
        continue
    print(n, end=" ")
```
+ `1 3 4`
- `1`
- `1 2 3 4`
- `1 3`
> `continue` skips only the round where `n` is 2. The loop carries on with 3 and 4.

? What is the difference between `break` and `continue`?
+ `break` leaves the loop; `continue` skips to the next round
- `continue` leaves the loop; `break` skips to the next round
- There is none: both end the loop
> `break` stops the loop completely. `continue` only skips the rest of the current round.

? What does `pass` do?
+ Nothing: it just holds a spot where code must go
- It skips to the next round of the loop
- It leaves the loop
> Python needs at least one line inside a loop or `if`. `pass` fills that spot until you write the real code.
