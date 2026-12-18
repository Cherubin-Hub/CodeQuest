---
title: Aligning Text with Format Specs
kind: theory_practice
---
=== theory
You know `{price:.2f}`. Format specs can do much more, which is perfect for neat tables.

**Width and alignment:** `<` left, `>` right, `^` center, then the width:

```python
team = "Comets"
print(f"[{team:<10}]")   # [Comets    ]
print(f"[{team:>10}]")   # [    Comets]
print(f"[{team:^10}]")   # [  Comets  ]
```

**Fill character:** put it before the alignment sign:

```python
print(f"{team:*^14}")    # ****Comets****
```

**Thousands separator** with `,`, and **percentages** with `%` (multiplies by 100 and adds `%`):

```python
fans = 1250000
win_rate = 0.625
print(f"{fans:,}")          # 1,250,000
print(f"{win_rate:.0%}")    # 62%
print(f"{win_rate:.1%}")    # 62.5%
```

You can combine them in this order: fill, align, width, `,`, decimals, type. So `{fans:>12,}` is right-aligned in 12 spaces with commas, and `{0.5:>6.0%}` gives `   50%`.

Numbers are right-aligned by default and text left-aligned, but saying it explicitly makes tables easier to read.
=== task
Build a sales table for a coffee roaster.

1. Write a function `row(name, bags, share)` that **returns** one line made of:
   - `name` left-aligned in 10 characters
   - `bags` right-aligned in 8 characters, with a thousands separator
   - `share` as a whole percentage (no decimals), right-aligned in 6 characters
2. Print `heading` centered in 24 characters, filled with `-`.
3. Loop over the indexes of `beans` and print `row(...)` for each bean.
4. Print a final row named `"Total"` with `sum(bags)` and `sum(shares)`.

Expected output:

```
--------ROASTERY--------
Ethiopia     1,250   42%
Colombia       980   33%
Sumatra     15,300   25%
Total       17,530  100%
```
=== hint
Inside `row`: `return f"{name:<10}{bags:>8,}{share:>6.0%}"`. The heading uses `-^24`.
=== starter
heading = "ROASTERY"
beans = ["Ethiopia", "Colombia", "Sumatra"]
bags = [1250, 980, 15300]
shares = [0.42, 0.33, 0.25]


def row(name, bags, share):
    # Your code here
    pass


# Print the heading, one row per bean, then the Total row
=== solution
heading = "ROASTERY"
beans = ["Ethiopia", "Colombia", "Sumatra"]
bags = [1250, 980, 15300]
shares = [0.42, 0.33, 0.25]


def row(name, bags, share):
    return f"{name:<10}{bags:>8,}{share:>6.0%}"


print(f"{heading:-^24}")
for i in range(len(beans)):
    print(row(beans[i], bags[i], shares[i]))
print(row("Total", sum(bags), sum(shares)))
=== tests
expr | row() pads and formats each column | row("Kenya", 7, 0.5) == "Kenya" + " " * 12 + "7" + " " * 3 + "50%"
expr | row() adds thousands separators | row("Java", 43210, 0.07) == "Java" + " " * 8 + "43,210" + " " * 4 + "7%"
code | Uses alignment specs | /:\s*<\s*10/
code | Uses a percent format | /\.0%\s*\}/
output | Prints the aligned table | --------ROASTERY--------\nEthiopia     1,250   42%\nColombia       980   33%\nSumatra     15,300   25%\nTotal       17,530  100%
=== quiz
? What does this print?
```python
print(f"[{7:>3}]")
```
- `[7  ]`
+ `[  7]`
- `[ 7 ]`
> `>3` right-aligns the value in a space 3 characters wide, so the padding goes on the left.

? What does `f"{2500000:,}"` give?
- `2.500.000`
+ `2,500,000`
- `2500,000`
> The `,` spec adds a comma between every group of three digits.

? What does `f"{0.256:.0%}"` give?
- `0.26%`
- `25%`
+ `26%`
> `%` multiplies by 100 (25.6) and `.0` rounds to no decimals, giving `26%`.
