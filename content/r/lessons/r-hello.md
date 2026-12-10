---
title: Hello, R
kind: theory_practice
xp: 10
---
=== theory
R runs a script from top to bottom. At the console (and in this editor), any expression you type on its own line is **auto-printed**:
```r
# A comment starts with a hash
21 * 2          # prints [1] 42
print("Hi")     # prints [1] "Hi"
cat("Hi\n")     # prints Hi
```
The `[1]` is R telling you the output is a vector and this line starts at element 1. `print()` shows strings in quotes, while `cat()` writes plain text and does **not** add a newline unless you include `"\n"`.
=== task
1. Add a comment that starts with `#`.
2. Print the string `"Hello, R!"` with `print()`.
3. On its own line, type the expression `21 * 2` so R auto-prints it.
4. Use `cat()` to write `Ready to learn` followed by a newline.
=== hint
`cat("Ready to learn\n")` ends with `\n` so the next output starts on a new line.
=== starter
# Write your first R script below

=== solution
# My first R script
print("Hello, R!")
21 * 2
cat("Ready to learn\n")
=== tests
output | Prints the greeting, auto-prints 42, then cats the message | [1] "Hello, R!"\n[1] 42\nReady to learn
code | Includes a comment | /#/
code | Uses print() and cat() | /print\s*\([\s\S]*cat\s*\(/
