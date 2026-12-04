---
title: str() and round()
kind: theory_practice
---
=== theory
The `+` operator can join two strings, but it refuses to join a string and a number: `"Wave " + 3` is a `TypeError`. Turn the number into text first with `str()`:

```python
wave = 3
banner = "Wave " + str(wave)
print(banner)   # Wave 3
```

(f-strings do this conversion for you, but `str()` is useful whenever you need the text itself.)

Floats can get long and messy. `round(number, digits)` gives back the number rounded to that many decimals:

```python
ratio = 2 / 3
print(ratio)            # 0.6666666666666666
print(round(ratio, 2))  # 0.67
print(round(7.8))       # 8 (no digits = whole number)
```

Unlike `f"{x:.2f}"`, which only changes how the number is *shown*, `round()` gives you a new number you can keep calculating with.
=== task
1. Create `label` by joining `"Level "` and `level` with `+` and `str()`.
2. Create `acc` as `accuracy * 100` rounded to **1** decimal.
3. Print one line built with `+` and `str()`:

```
Level 12 | Accuracy: 87.7%
```
=== hint
`acc = round(accuracy * 100, 1)`, then `print(label + " | Accuracy: " + str(acc) + "%")`.
=== starter
level = 12
accuracy = 0.87654

# Your code here
=== solution
level = 12
accuracy = 0.87654

label = "Level " + str(level)
acc = round(accuracy * 100, 1)

print(label + " | Accuracy: " + str(acc) + "%")
=== tests
expr | label is Level 12 | label == "Level 12"
expr | acc is 87.7 | acc == 87.7
code | Uses str() | /str\s*\(/
code | Uses round() | /round\s*\(/
output | Prints the stats line | Level 12 | Accuracy: 87.7%
