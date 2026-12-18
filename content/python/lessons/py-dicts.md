---
title: Creating Dictionaries
kind: theory_practice
---
=== theory
A list finds things by position. A **dictionary** (`dict`) finds things by name. It stores **key: value** pairs inside curly braces:

```python
roasts = {"Ethiopia": "light", "Colombia": "medium", "Sumatra": "dark"}
print(roasts["Sumatra"])
print(len(roasts))
```

```
dark
3
```

Put the key in square brackets to read its value. `len()` counts the pairs. Keys are usually strings, but numbers work too, and values can be anything: numbers, strings, lists, even other dicts. Each key appears only once.

Asking for a key that isn't there stops the program with a `KeyError`:

```python
print(roasts["Kenya"])
```

```
KeyError: 'Kenya'
```

Keys are also case-sensitive, so `"sumatra"` and `"Sumatra"` are different keys. When you print a whole dict, Python shows it with its braces and quotes, in the order the pairs were added:

```python
print(roasts)  # {'Ethiopia': 'light', 'Colombia': 'medium', 'Sumatra': 'dark'}
```
=== task
You run a bakery counter.

1. Create a dictionary `menu` with exactly these pairs, in this order: `"croissant"` → `3.5`, `"bagel"` → `2.25`, `"muffin"` → `2.75`.
2. Print `Bagel: $2.25` by reading the price with `menu["bagel"]` (format it with `:.2f`).
3. The variable `order` holds `"muffin"`. Print `Your muffin costs $2.75` by reading `menu[order]`.
4. Print `Items on the menu: 3` using `len()`.

Expected output:

```
Bagel: $2.25
Your muffin costs $2.75
Items on the menu: 3
```
=== hint
A key can come from a variable: `menu[order]` looks up whatever string `order` holds.
=== starter
# 1. Create the menu dict
# Your code here

order = "muffin"

# 2-4. Print the three lines
# Your code here
=== solution
menu = {"croissant": 3.5, "bagel": 2.25, "muffin": 2.75}

order = "muffin"

print(f"Bagel: ${menu['bagel']:.2f}")
print(f"Your {order} costs ${menu[order]:.2f}")
print(f"Items on the menu: {len(menu)}")
=== tests
expr | menu holds the three prices | menu == {"croissant": 3.5, "bagel": 2.25, "muffin": 2.75}
code | Reads a value with menu[order] | /menu\s*\[\s*order\s*\]/
code | Uses len() on the dict | /len\s*\(\s*menu\s*\)/
output | Prints the three lines | Bagel: $2.25\nYour muffin costs $2.75\nItems on the menu: 3
=== quiz
? What does this print?
```python
seats = {"A1": "Mia", "A2": "Jon", "B1": "Ola"}
print(seats["A2"])
```
- `A2`
+ `Jon`
- `Mia`
> The key goes in the brackets, and you get its value back: `"A2"` maps to `"Jon"`.

? What happens when you run `seats["C9"]` and `"C9"` isn't a key?
- It returns `None`
- It returns an empty string
+ It raises a `KeyError`
> Square-bracket lookups need the key to exist. A missing key stops the program with `KeyError: 'C9'`.

? What does `len({"red": 1, "blue": 2})` give?
- `4`
+ `2`
- `1`
> `len()` counts key: value pairs, not keys and values separately.
