---
title: Final: Number Staircase
kind: mastery
xp: 40
gems: 10
---
=== theory
Welcome to the final challenges! These problems mix everything from your quest: loops, functions, strings, lists and careful output. Take them one step at a time.

This one is a classic pattern puzzle. An outer loop walks through the rows, and an inner loop builds each row piece by piece. The tricky part is getting the spacing and newlines exactly right, so no extra space at the end of a row and no extra newline at the very end.
=== task
Write a function `staircase(n)` that **returns** (not prints) a string with `n` rows. Row 1 is `1`, row 2 is `1 2`, row 3 is `1 2 3`, and so on. Numbers in a row are separated by a single space, rows are joined with `"\n"`, and there is no trailing space or trailing newline. `staircase(0)` returns an empty string.

Build it with **nested loops**, then print `staircase(4)`. Expected output:

```
1
1 2
1 2 3
1 2 3 4
```
=== hint
For each row, start with `line = ""`, add a space before every number except the first, then add `line` to the result. Add `"\n"` only when `row < n`.
=== starter
def staircase(n):
    pass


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
