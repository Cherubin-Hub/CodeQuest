---
title: Defining Functions
kind: theory_practice
---
=== theory
A **function** is a named block of code you can run whenever you like. Define it once with `def`, then *call* it by writing its name followed by parentheses.

```python
def cheer():
    print("Level up!")
    print("+50 XP")

cheer()
cheer()
```

The two `print()` lines run each time `cheer()` is called, so this prints four lines.

Rules to remember:

- `def`, then the name (snake_case), then `()` and a colon `:`
- the body is **indented**
- defining a function does **not** run it — only calling it does

Functions keep your code tidy: write a task once, reuse it everywhere.
=== task
Define a function called `show_banner` that prints these two lines:

```
*** Snack Shop ***
Open 24/7
```

Then call it **twice**, so the full output is:

```
*** Snack Shop ***
Open 24/7
*** Snack Shop ***
Open 24/7
```
=== hint
`def show_banner():` with two indented `print()` lines, then `show_banner()` twice (not indented).
=== starter
# Define show_banner here
# Your code here

=== solution
def show_banner():
    print("*** Snack Shop ***")
    print("Open 24/7")


show_banner()
show_banner()
=== tests
code | Defines show_banner with def | /def\s+show_banner\s*\(\s*\)\s*:/
expr | show_banner is a function | callable(show_banner)
output | Banner printed twice | *** Snack Shop ***\nOpen 24/7\n*** Snack Shop ***\nOpen 24/7
