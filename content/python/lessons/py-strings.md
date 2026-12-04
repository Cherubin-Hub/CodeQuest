---
title: Strings
kind: theory_practice
---
=== theory
A **string** is text. Wrap it in single or double quotes; both work the same:

```python
snack = "popcorn"
drink = 'lemonade'
```

Pick the kind that lets you use the other inside: `"It's snack time"` works, because the apostrophe isn't the closing quote.

Join strings with `+` (this is called **concatenation**). Python won't add spaces for you:

```python
combo = snack + " and " + drink
print(combo)        # popcorn and lemonade
print(len(combo))   # 20
```

`len()` tells you how many characters a string has, counting spaces and punctuation.

Careful: `+` only joins strings with strings. `"Level " + 5` causes an error. For now, mix text and numbers with commas in `print()`.
=== task
Using the given variables:

1. Create `full_name` by joining `first` and `last` with a space between them (use `+`).
2. Create `name_length` holding the length of `full_name` (use `len()`).
3. Print `full_name`, then print `name_length`.

Expected output:

```
Kai Storm
9
```
=== hint
`full_name = first + " " + last`
=== starter
first = "Kai"
last = "Storm"
# Your code here
=== solution
first = "Kai"
last = "Storm"
full_name = first + " " + last
name_length = len(full_name)
print(full_name)
print(name_length)
=== tests
expr | full_name is "Kai Storm" | full_name == "Kai Storm"
expr | name_length is 9 | name_length == 9
code | Uses + to join | /first\s*\+/
code | Uses len() | /len\s*\(/
output | Prints name and length | Kai Storm\n9
