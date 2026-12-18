---
title: Cleaning Text with strip() and replace()
kind: theory_practice
---
=== theory
Text typed by people, or copied from forms, is often messy: stray spaces, tabs, newlines, extra symbols. Two methods tidy it up.

`strip()` removes whitespace (spaces, tabs `\t`, newlines `\n`) from **both ends**. `lstrip()` cleans only the left end, and `rstrip()` only the right. Spaces in the middle are left alone:

```python
order = "   iced  mocha \n"
print(f"[{order.strip()}]")    # [iced  mocha]
print(f"[{order.rstrip()}]")   # [   iced  mocha]
```

Give `strip()` some characters and it removes those from the ends instead:

```python
print("~~Grand Opening~~".strip("~"))   # Grand Opening
print("0007".lstrip("0"))               # 7
```

`replace(old, new)` swaps **every** match of `old` for `new`:

```python
print("2026/05/14".replace("/", "-"))   # 2026-05-14
```

Like every string method, these return a new string. You can even **chain** them, because each call returns a string you can call another method on: `text.strip().replace(",", ".")`.
=== task
A plant shop's order form produced messy values. Create:

- `plant`: `raw_plant` with the whitespace removed from both ends
- `tag`: `raw_tag` with the `*` characters removed from both ends
- `shelf`: `raw_shelf` with the leading zeros removed (use `lstrip`)
- `price`: `raw_price` with the `"$"` removed and the `","` replaced by `"."`

Then print them like this (the last line doubles the price, shown with 2 decimals):

```
[Snake Plant]
[SALE]
Shelf 42
Price 12.50
Two plants: 25.00
```
=== hint
Chain two `replace()` calls for the price. Then `float(price) * 2` with `:.2f` gives the last line.
=== starter
raw_plant = "   Snake Plant  \n"
raw_tag = "***SALE***"
raw_shelf = "00042"
raw_price = "$12,50"

# Your code here

=== solution
raw_plant = "   Snake Plant  \n"
raw_tag = "***SALE***"
raw_shelf = "00042"
raw_price = "$12,50"

plant = raw_plant.strip()
tag = raw_tag.strip("*")
shelf = raw_shelf.lstrip("0")
price = raw_price.replace("$", "").replace(",", ".")

print(f"[{plant}]")
print(f"[{tag}]")
print(f"Shelf {shelf}")
print(f"Price {price}")
print(f"Two plants: {float(price) * 2:.2f}")
=== tests
expr | plant and tag are clean | plant == "Snake Plant" and tag == "SALE"
expr | shelf and price are clean | shelf == "42" and price == "12.50"
code | Uses strip() and replace() | /\.strip\s*\([\s\S]*\.replace\s*\(|\.replace\s*\([\s\S]*\.strip\s*\(/
code | Uses lstrip() for the shelf | /\.lstrip\s*\(/
output | Prints the cleaned values | [Snake Plant]\n[SALE]\nShelf 42\nPrice 12.50\nTwo plants: 25.00
=== quiz
? What does this print?
```python
print("--ready--".strip("-"))
```
- `--ready`
+ `ready`
- `ready--`
- `--ready--`
> Given characters, `strip()` removes them from both ends until it meets a different character.

? What is `"  hot  cocoa  ".strip()`?
- `"hotcocoa"`
- `"hot cocoa"`
+ `"hot  cocoa"`
> `strip()` only cleans the two ends. The two spaces in the middle stay exactly as they were.

? What does `"banana".replace("a", "o")` give?
- `"bonana"`
- `"banano"`
+ `"bonono"`
> `replace()` swaps every match, not just the first one.
