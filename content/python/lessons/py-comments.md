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
2. Add your own comment with a few words of your choice, anywhere in the file. The `# Your code here` line is already there, so it doesn't count.

The output should be exactly:

```
Enter the cave
Find the treasure
```
=== hint
Comment out a line by putting `#` at its very start. For your own note, start a new line with `#` and write a few words after it.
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
code | Adds a comment of your own | /#(?!\s*print\s*\()(?!\s*Your code here\s*$)[ \t]*\S/m
=== quiz
? What does this print?
```python
# print("Ready")
print("Set")  # almost there
print("Go!")
```
- `Ready`, `Set` and `Go!` on three lines
+ `Set` on one line, then `Go!` on the next
- `Set  # almost there`, then `Go!`
> Python ignores everything after a `#`, so the first line is switched off and the note after `print("Set")` is never shown.

? What does Python do with a comment when the program runs?
- It prints the comment
+ It ignores it completely
- It runs it as code at the end
> Comments are notes for humans. They never change what the program does.

? You want a note that is three lines long. How do you write it?
- Put one `#` at the start of the first line only
+ Start each of the three lines with `#`
- Wrap the note in quotes
> Python has no special multi-line comment symbol, so each line of the note needs its own `#`.
