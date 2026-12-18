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
Join three pieces with `+`: `first`, a string that holds just one space, and `last`. Then pass `full_name` to `len()`.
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
=== quiz
? What does this print?
```python
city = "Rome"
print(city + "trip")
```
+ `Rometrip`
- `Rome trip`
- `city trip`
> `+` glues strings together exactly as they are. It never adds a space, so you have to add one yourself.

? What does this print?
```python
print(len("ice cream"))
```
- `8`
+ `9`
- `2`
> `len()` counts every character, and the space in the middle counts too.

? Which of these causes an error?
- `"Level " + "5"`
+ `"Level " + 5`
- `print("Level", 5)`
> `+` only joins a string with another string. To mix text and a number, use commas in `print()`.
