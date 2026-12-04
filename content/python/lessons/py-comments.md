---
title: Comments
kind: theory_practice
---
=== theory
A **comment** is a note for humans. Python ignores everything after a `#` on that line, so comments never change what your program does.

```python
# Daily quest log
print("Collect 3 mushrooms")  # the first task
# print("Fight the dragon")    <- switched off for now
```

Comments are great for two things:

- **Explaining** why your code does something, so future-you (or a teammate) understands it.
- **Switching off** a line while testing, without deleting it. This is called "commenting out" code.

A comment can sit on its own line or at the end of a line of code. Python has no special multi-line comment symbol, so for longer notes just start each line with `#`.
=== task
The starter prints three lines, but the boss battle isn't ready yet.

1. Comment out the line that prints `Boss battle!` (put `#` in front of it).
2. Add your own comment on a new line, anywhere in the file.

The output should be exactly:

```
Enter the cave
Find the treasure
```
=== hint
Put `#` at the very start of the `print("Boss battle!")` line.
=== starter
print("Enter the cave")
print("Boss battle!")
print("Find the treasure")
# Your code here
=== solution
# Today's adventure route
print("Enter the cave")
# print("Boss battle!")
print("Find the treasure")
=== tests
output | Prints only the two ready steps | Enter the cave\nFind the treasure
code | Boss battle line is commented out | /#\s*print\s*\(\s*["']Boss battle!["']\s*\)/
code | Has at least two comments | /#[\s\S]*#/
