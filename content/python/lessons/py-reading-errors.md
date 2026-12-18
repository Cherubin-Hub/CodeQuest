---
title: Reading Error Messages
kind: theory_practice
---
=== theory
Every programmer sees errors, every day. An error isn't a disaster: it's Python telling you what went wrong. When your program fails, the editor shows a line like this:

```
NameError: name 'scroe' is not defined (line 3)
```

Read it in three parts:

- **The error type** (`NameError`): what kind of problem it is.
- **The message**: the details. Here, Python doesn't know any variable called `scroe`.
- **The line number** (`line 3`): where to look.

Python **stops** at that line. The lines before it already ran, but nothing after it runs. So fix that error, run again, and see if there's another one. Fixing **one error at a time** is how every programmer works.

Three errors you'll meet often:

| Error | What it usually means |
|-------|-----------------------|
| `NameError` | A typo in a name, or a variable used before it's created |
| `TypeError` | Values of the wrong kind mixed together, like `"Level " + 5` |
| `SyntaxError` | Python can't read the code, often because a closing quote `"` or bracket `)` is missing |

A `SyntaxError` is found before anything runs, so nothing is printed at all.
=== task
The plant card below has **three** bugs. Run the code, read the error, fix the line it points to, and run again. Repeat until there are no errors left.

Keep the three variables as they are, and keep printing `plant`, `water_days` and `sunny` (don't type their values into the text). When everything is fixed, the output is exactly:

```
Plant: Fern
Water every 3 days
Sunny spot: True
```
=== hint
Always start at the line number in the error. A `NameError` here is a typo. For the `TypeError`, remember that commas in `print()` can mix text and numbers safely.
=== starter
# Fix the bugs one at a time
plant = "Fern"
water_days = 3
sunny = True
print("Plant:", plnat)
print("Water every " + water_days + " days")
print("Sunny spot:, sunny)
=== solution
# Fix the bugs one at a time
plant = "Fern"
water_days = 3
sunny = True
print("Plant:", plant)
print("Water every", water_days, "days")
print("Sunny spot:", sunny)
=== tests
output | Prints the plant card | Plant: Fern\nWater every 3 days\nSunny spot: True
nocode | Fixes the misspelled name plnat | /\bplnat\b/
nocode | Doesn't join text and a number with + | /["']\s*\+\s*water_days|water_days\s*\+\s*["']/
code | Prints the variables instead of typing their values | /^(?=[\s\S]*print\s*\([^\n]*\bplant\b)(?=[\s\S]*print\s*\([^\n]*\bwater_days\b)(?=[\s\S]*print\s*\([^\n]*\bsunny\b)/
expr | The variables are unchanged | plant == "Fern" and water_days == 3 and sunny is True
=== quiz
? The editor shows `NameError: name 'coins' is not defined (line 4)`. Where should you look first?
+ Line 4, for a misspelled `coins` or one that isn't created yet
- Line 1, because errors always start at the top
- The last line of the program
> The line number tells you exactly where Python stopped. Start there.

? What happens when you run this?
```python
print("Start")
print(scroe)
print("End")
```
- Nothing is printed, only the error
+ `Start` is printed, then the error appears
- `Start` and `End` are printed, then the error appears
> Python runs top to bottom and stops at the line with the error. The first line already ran, and the last one never does.

? Which line causes a `TypeError`?
- `print("Lives:", 3)`
- `print("Lives: " + "3")`
+ `print("Lives: " + 3)`
> `+` can't join a string and a number. Commas in `print()`, or `"3"` as a string, both work.
