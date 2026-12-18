---
title: Searching Inside Text
kind: theory_practice
---
=== theory
You already know `in`, which answers yes or no. These methods tell you more.

`find(text)` returns the **index** where `text` first appears, or `-1` if it isn't there at all:

```python
shelf = "Atlas of Tiny Islands"
print(shelf.find("Tiny"))    # 9
print(shelf.find("Moon"))    # -1  (not found, no error)
```

`count(text)` tells you how many times `text` appears. Matches don't overlap:

```python
print(shelf.count("a"))      # 2  (capital A is a different letter)
print("zzzz".count("zz"))    # 2
```

`startswith()` and `endswith()` check the ends and return `True` or `False`:

```python
ticket = "MUS-2026-0815"
print(ticket.startswith("MUS"))   # True
print(ticket.endswith("15"))      # True
```

These are case-sensitive, like everything with strings. To search without caring about case, lowercase the text first: `title.lower().count("a")`.
=== task
Investigate a library book's code and title. Create:

| Variable | Value |
|---|---|
| `first_dash` | the index of the first `"-"` in `code` |
| `missing` | the result of finding `"X"` in `code` |
| `o_count` | how many times `"o"` appears in `title` |
| `is_fiction` | whether `code` starts with `"LIB-FIC"` |
| `is_moon_book` | whether `title` ends with `"moons"` |

Then print:

```
First dash at 3
X found at -1
Letter o appears 4 times
Fiction: True
Ends with moons: True
```
=== hint
Use `code.find(...)`, `title.count("o")`, `code.startswith(...)` and `title.endswith(...)`.
=== starter
code = "LIB-FIC-0042"
title = "the map of lost moons"

# Your code here

=== solution
code = "LIB-FIC-0042"
title = "the map of lost moons"

first_dash = code.find("-")
missing = code.find("X")
o_count = title.count("o")
is_fiction = code.startswith("LIB-FIC")
is_moon_book = title.endswith("moons")

print(f"First dash at {first_dash}")
print(f"X found at {missing}")
print(f"Letter o appears {o_count} times")
print(f"Fiction: {is_fiction}")
print(f"Ends with moons: {is_moon_book}")
=== tests
expr | find() and count() results are right | first_dash == 3 and missing == -1 and o_count == 4
expr | startswith() and endswith() results are right | is_fiction is True and is_moon_book is True
code | Uses find() and count() | /\.find\s*\([\s\S]*\.count\s*\(|\.count\s*\([\s\S]*\.find\s*\(/
code | Uses startswith() and endswith() | /\.startswith\s*\([\s\S]*\.endswith\s*\(|\.endswith\s*\([\s\S]*\.startswith\s*\(/
output | Prints the five findings | First dash at 3\nX found at -1\nLetter o appears 4 times\nFiction: True\nEnds with moons: True
=== quiz
? What does this print?
```python
print("banana".find("an"))
```
- `0`
+ `1`
- `2`
> The first `"an"` starts at index 1 (the `b` is index 0).

? What does `"ribbon".find("x")` give?
- An error
- `None`
+ `-1`
- `False`
> `find()` returns `-1` when the text isn't there, so your program keeps running.

? What does `"aaaa".count("aa")` give?
+ `2`
- `3`
- `4`
> `count()` doesn't overlap matches: after finding `aa` at 0, it carries on from index 2.
