---
title: Membership with in
kind: theory_practice
---
=== theory
The `in` operator checks whether one string appears **inside** another. The answer is a boolean:

```python
spell = "fireball"
print("fire" in spell)      # True
print("ice" in spell)       # False
print("ice" not in spell)   # True
```

`not in` is the opposite: `True` when the text is **missing**.

The check is case-sensitive, so `"Fire" in spell` is `False`. You can fix that by lowering the string first:

```python
title = "Dragon Slayer"
print("dragon" in title.lower())   # True
```

`.lower()` is a built-in tool that belongs to every string. You use it by writing a dot after the string, then `lower()`. It gives a lowercase copy of the string (and `.upper()` gives an uppercase one). Membership is great for spotting keywords, checking for a letter, or filtering out banned words.
=== task
Check the given strings:

1. `has_berry`: is `"berry"` in `smoothie`?
2. `no_nuts`: is `"nut"` **not in** `smoothie`?
3. `is_rare`: is `"rare"` in `item` (ignoring case, use `.lower()`)?
4. Print all three on one line.

Expected output:

```
True True True
```
=== hint
Lowercase `item` first by adding `.lower()` right after it. Then check whether `"rare"` is `in` that lowercase copy.
=== starter
smoothie = "strawberry banana"
item = "RARE Golden Egg"
# Your code here
=== solution
smoothie = "strawberry banana"
item = "RARE Golden Egg"
has_berry = "berry" in smoothie
no_nuts = "nut" not in smoothie
is_rare = "rare" in item.lower()
print(has_berry, no_nuts, is_rare)
=== tests
code | Uses not in | /\bnot\s+in\b/
code | Uses .lower() | /\.lower\s*\(\s*\)/
expr | All three are True | has_berry is True and no_nuts is True and is_rare is True
nocode | Calculates the answers instead of typing True or False | /(has_berry|no_nuts|is_rare)\s*=\s*(True|False)\b/
output | Prints the results | True True True
=== quiz
? What does this print?
```python
print("cat" in "concatenate")
```
+ `True`
- `False`
- `cat`
> `in` looks for the letters anywhere inside the string, and "con**cat**enate" contains `cat`.

? What does this print?
```python
print("Tea" in "green tea")
```
- `True`
+ `False`
- `Tea`
> The check is case-sensitive: `"Tea"` with a capital T doesn't appear in `"green tea"`.

? What does this print?
```python
print("moon".upper())
```
- `moon`
- `Moon`
+ `MOON`
> `.upper()` gives a copy of the string with every letter in uppercase.
