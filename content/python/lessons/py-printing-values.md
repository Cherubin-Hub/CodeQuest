---
title: Printing Several Values
kind: theory_practice
---
=== theory
`print()` can show more than one value at once. Separate the values with **commas**, and Python puts a single space between them:

```python
print("Level", 7)
print("Coins:", 120, "Gems:", 4)
```

Output:

```
Level 7
Coins: 120 Gems: 4
```

You can mix text and numbers freely. Notice that you don't add the spaces yourself: the comma takes care of that. If you write `print("Level ", 7)` with an extra space inside the quotes, you'll get two spaces in the output.

Calling `print()` with nothing inside prints an empty line, which is handy for spacing out your output.
=== task
Use **one** `print()` call with comma-separated values to print exactly:

```
Player Mia has 3 lives
```

Give `3` as a number (no quotes) in your call.
=== hint
Put the words in quotes and the `3` without quotes, with commas between the values. Don't add spaces at the edges of your text: the commas add them for you.
=== starter
# Print the player status with one print() call
# Your code here
=== solution
print("Player Mia has", 3, "lives")
=== tests
output | Prints the status line | Player Mia has 3 lives
code | Uses commas inside print() | /print\s*\([^)]*,[^)]*\)/
code | Passes 3 as a number | /,\s*3\s*[,)]/
=== quiz
? What does this print?
```python
print("Gems:", 12)
```
- `Gems:12`
+ `Gems: 12`
- `Gems:, 12`
> The comma between values becomes one space in the output. The comma itself isn't printed.

? What does this print?
```python
print("Hat", "Scarf", 3)
```
- `HatScarf3`
- `Hat, Scarf, 3`
+ `Hat Scarf 3`
> Each comma puts a single space between the values, so the three values come out with one space between each.

? What does `print()` do with nothing inside the parentheses?
- It shows an error
+ It prints an empty line
- Nothing at all: the next `print()` continues on the same line
> An empty `print()` just writes a blank line, which is handy for spacing out your output.
