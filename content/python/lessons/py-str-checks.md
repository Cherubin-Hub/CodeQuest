---
title: Validating Text
kind: theory_practice
---
=== theory
Before you trust text, check what it contains. These methods return `True` or `False`:

| Method | `True` when every character is... |
|---|---|
| `isdigit()` | a digit `0`–`9` |
| `isalpha()` | a letter |
| `isalnum()` | a letter or a digit |
| `isspace()` | whitespace (spaces, tabs, newlines) |

```python
print("2048".isdigit())     # True
print("20.5".isdigit())     # False  (the dot isn't a digit)
print("-3".isdigit())       # False  (neither is the minus)
print("Kiwi".isalpha())     # True
print("Kiwi 2".isalnum())   # False  (the space spoils it)
print("   ".isspace())      # True
```

One surprise: an **empty string** gives `False` for all four, because it has no characters to pass the check.

This lets you guard risky steps. `int("12k")` would crash your program, so check first:

```python
lives = "12"
if lives.isdigit():
    print(int(lives) + 1)   # 13
```
=== task
Write a function `check_signup(username, age_text)` for an arcade club. It checks these rules in order and returns the first message that applies:

1. `username` is empty or only whitespace: return `"Username is blank"`
2. `username` contains anything other than letters and digits: return `"Username: letters and digits only"`
3. `age_text` is not made only of digits: return `"Age must be a whole number"`
4. Otherwise return `"Welcome, <username>! Age <age>"`, with the age converted to an `int`.

Running the calls in the starter prints:

```
Welcome, Zed42! Age 11
Username is blank
Username: letters and digits only
Age must be a whole number
Welcome, Ivy! Age 9
```
=== hint
Rule 1 needs two checks joined with `or`, because `"".isspace()` is `False`. Then use `not username.isalnum()` and `not age_text.isdigit()`.
=== starter
def check_signup(username, age_text):
    # Your code here
    pass


print(check_signup("Zed42", "11"))
print(check_signup("   ", "10"))
print(check_signup("ace_7", "12"))
print(check_signup("Mo", "ten"))
print(check_signup("Ivy", "09"))
=== solution
def check_signup(username, age_text):
    if username == "" or username.isspace():
        return "Username is blank"
    if not username.isalnum():
        return "Username: letters and digits only"
    if not age_text.isdigit():
        return "Age must be a whole number"
    return f"Welcome, {username}! Age {int(age_text)}"


print(check_signup("Zed42", "11"))
print(check_signup("   ", "10"))
print(check_signup("ace_7", "12"))
print(check_signup("Mo", "ten"))
print(check_signup("Ivy", "09"))
=== tests
expr | Blank usernames are refused, even empty ones | check_signup("", "12") == "Username is blank" and check_signup(" \t ", "12") == "Username is blank"
expr | Symbols in the username are refused | check_signup("pix-el", "12") == "Username: letters and digits only"
expr | Ages must be digits | check_signup("Rio", "8.5") == "Age must be a whole number" and check_signup("Rio", "-8") == "Age must be a whole number"
expr | Valid signups are welcomed | check_signup("Nova7", "014") == "Welcome, Nova7! Age 14"
code | Uses isalnum() and isdigit() | /\.isalnum\s*\(\s*\)[\s\S]*\.isdigit\s*\(\s*\)|\.isdigit\s*\(\s*\)[\s\S]*\.isalnum\s*\(\s*\)/
output | Prints the five results | Welcome, Zed42! Age 11\nUsername is blank\nUsername: letters and digits only\nAge must be a whole number\nWelcome, Ivy! Age 9
=== quiz
? What does this print?
```python
print("-7".isdigit())
```
- `True`
+ `False`
- An error
> The minus sign isn't a digit, so the whole check fails.

? Which of these is `True`?
- `"hello world".isalpha()`
+ `"R2D2".isalnum()`
- `"".isspace()`
- `"3.14".isdigit()`
> `"R2D2"` is only letters and digits. The space, the empty string and the dot make the others `False`.

? Why check `text.isdigit()` before calling `int(text)`?
- It makes `int()` faster
+ `int()` crashes on text like `"12k"`, so you can catch bad input first
- `int()` only works on text that passed `isdigit()` earlier
> Checking first lets your program respond politely instead of stopping with an error.
