---
title: Hello, Python!
kind: theory_practice
---
=== theory
Every Python adventure starts with `print()`. Whatever you put inside the parentheses is shown on the screen:

```python
print("Quest started!")
print(42)
```

Text goes inside quotes (`"..."` or `'...'`). Numbers don't need quotes. Each `print()` writes a new line.

In these lessons, every value is written right in your code. Your programs never stop to ask you to type something while they run.
=== task
Print exactly:

```
Hello, Python!
```
=== hint
Put the text in quotes, inside the parentheses of `print()`. Copy the capital letters, the comma and the `!` exactly.
=== starter
# Print your greeting below

=== solution
print("Hello, Python!")
=== tests
code | Uses print() | /print\s*\(/
output | Prints Hello, Python! | Hello, Python!
=== quiz
? What does this print?
```python
print("Tea time")
print(5)
```
- `Tea time 5` on one line
+ `Tea time` on one line, then `5` on the next
- `"Tea time"` and `5`, with the quotes
> Each `print()` writes its own line, and the quotes only mark where the text starts and ends. They aren't printed.

? Which line prints the text `Good morning`?
- `print(Good morning)`
- `print "Good morning"`
+ `print("Good morning")`
> Text needs quotes, and the value goes inside the parentheses of `print()`.

? Which value can you print without quotes?
+ `42`
- `Hello`
- `Level up`
> Numbers don't need quotes. Words are text, so they always go inside quotes.
