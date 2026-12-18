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

In the next lessons, some starters give a function the body `pass`. `pass` means "do nothing": it just holds the spot until you write your code there.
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
Indent the two `print()` lines under the `def` line. Put the two calls below the function with no indent, so they are outside it.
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
=== quiz
? What does this print?
```python
def greet():
    print("Hi")

print("Start")
```
+ Only `Start`
- `Hi`, then `Start`
- `Start`, then `Hi`
- Nothing at all
> Defining a function doesn't run it. `greet()` is never called, so only `Start` is printed.

? How many times does `Ready!` appear?
```python
def get_set():
    print("Ready!")

get_set()
get_set()
get_set()
```
- 1
+ 3
- 4
> The body runs once per call, and there are three calls. The `def` lines themselves print nothing.

? What's wrong with this function?
```python
def wave()
    print("Hello!")
```
+ The colon `:` is missing after `wave()`
- The `print()` line should not be indented
- Function names must use capital letters
- Nothing, it works
> Every `def` line ends with a colon. The indented line below it is the function's body.
