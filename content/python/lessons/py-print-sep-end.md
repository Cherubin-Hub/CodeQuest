---
title: print() with sep and end
kind: theory_practice
---
=== theory
`print()` has two handy settings. You change them by naming them inside the parentheses, after the values, like `sep="-"`. (The Functions chapter explains these named settings properly.)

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
Line 1: pass all three variables to one `print()` and set `sep` to the slash. Line 2 needs two prints: set `end` on the first one so the second continues on the same line.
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
=== quiz
? What does this print?
```python
print("red", "green", "blue", sep="-")
```
+ `red-green-blue`
- `red green blue`
- `red-green-blue-`
- `-red-green-blue-`
> `sep` goes only *between* the values, never before the first or after the last.

? What does this print?
```python
print("Loading", end="")
print("done")
```
- `Loading` and `done` on two lines
+ `Loadingdone`
- `Loading done`
> `end=""` replaces the newline with nothing, so the next print continues right after it, without even a space.

? What does `print()` put at the end by default?
+ A newline, `"\n"`, so the next print starts on a new line
- A space
- Nothing at all
> That's why every plain `print()` starts a fresh line. Setting `end` changes it.
