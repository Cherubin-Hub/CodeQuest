---
title: Final: Number Staircase
kind: mastery
xp: 40
gems: 10
---
=== theory
Welcome to the final challenges! These problems mix everything from your quest: loops, functions, strings, lists and careful output. Take them one step at a time.

This one is a pattern puzzle, and it uses three things you've already met:

- **Building a string in a loop.** Start with an empty string and grow it with `+=`, just like an accumulator.
- **The newline character `"\n"`.** Inside a string it starts a new line, so `"ab\ncd"` prints on two lines.
- **Returning instead of printing.** The function hands the finished string back with `return`, and the code that called it decides to print it.

```python
def stars(count):
    line = ""
    for i in range(count):
        line += "*"
    return line

print(stars(3))  # ***
```

For the staircase, an outer loop walks through the rows and an inner loop builds each row. The tricky part is the spacing: put a space *between* numbers but never after the last one (no "trailing space"), and put `"\n"` *between* rows but never after the last row.
=== task
Write a function `staircase(n)` that **returns** (not prints) a string with `n` rows. Row 1 is `1`, row 2 is `1 2`, row 3 is `1 2 3`, and so on. Numbers in a row are separated by a single space, rows are joined with `"\n"`, and there is no trailing space or trailing newline. `staircase(0)` returns an empty string.

For example, `staircase(3)` must return exactly `"1\n1 2\n1 2 3"`: one string, with a `"\n"` between rows and nothing after `3`.

Build it with **nested loops**, then print `staircase(4)`. Expected output:

```
1
1 2
1 2 3
1 2 3 4
```
=== hint
Use two string accumulators: `result` for the whole staircase, and `line` for one row (reset it to `""` at the start of each row). Add a space only before numbers that aren't the first, and add `"\n"` only after rows that aren't the last. `str()` turns a number into text you can add.
=== starter
def staircase(n):
    pass  # placeholder: replace this with your code


print(staircase(4))
=== solution
def staircase(n):
    result = ""
    for row in range(1, n + 1):
        line = ""
        for number in range(1, row + 1):
            if number > 1:
                line += " "
            line += str(number)
        result += line
        if row < n:
            result += "\n"
    return result


print(staircase(4))
=== tests
output | Prints the 4-row staircase | 1\n1 2\n1 2 3\n1 2 3 4
expr | Small staircases are exact | staircase(1) == "1" and staircase(2) == "1\n1 2" and staircase(0) == ""
expr | No trailing spaces or newline | staircase(3) == "1\n1 2\n1 2 3"
expr | Works for bigger n | staircase(10).split("\n")[-1] == "1 2 3 4 5 6 7 8 9 10" and staircase(10).count("\n") == 9
code | Uses nested loops | /for[^\n]*:[\s\S]*\n\s+for\b/
