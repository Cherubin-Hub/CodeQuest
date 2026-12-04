---
title: print() with sep and end
kind: theory_practice
---
=== theory
`print()` has two handy settings you can change with keyword arguments.

**`sep`** is what goes *between* the values. By default it is a single space:

```python
print("HP", "MP", "XP")              # HP MP XP
print("HP", "MP", "XP", sep=" / ")   # HP / MP / XP
print("snake", "case", sep="_")      # snake_case
```

**`end`** is what goes *after* everything. By default it is a newline (`"\n"`), which is why each `print()` starts a new line. Change it and the next print continues on the same line:

```python
print("Brewing", end="")
print("...", end=" ")
print("coffee ready!")
# Brewing... coffee ready!
```

Use `sep` to glue several values together, and `end` to build one line out of several prints.
=== task
Using `sep` and `end`:

1. Print `day`, `month` and `year` separated by `/` (pass the three variables to one `print()`).
2. Print `Saving` with `end="... "`, then print `saved!` with a second `print()`.

Expected output:

```
14/3/2026
Saving... saved!
```
=== hint
`print(day, month, year, sep="/")` then `print("Saving", end="... ")` and `print("saved!")`.
=== starter
day = 14
month = 3
year = 2026

# Your code here
=== solution
day = 14
month = 3
year = 2026

print(day, month, year, sep="/")
print("Saving", end="... ")
print("saved!")
=== tests
code | Uses sep= | /sep\s*=/
code | Uses end= | /end\s*=/
code | Prints the date variables | /print\(\s*day\s*,\s*month\s*,\s*year/
output | Prints the date and save message | 14/3/2026\nSaving... saved!
