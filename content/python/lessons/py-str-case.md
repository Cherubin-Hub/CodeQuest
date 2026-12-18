---
title: Changing Letter Case
kind: theory_practice
---
=== theory
Strings come with built-in tools called **methods**. You call a method with a dot after the string: `text.upper()`. Four of them change letter case:

```python
cake = "lemon DRIZZLE cake"
print(cake.upper())       # LEMON DRIZZLE CAKE
print(cake.lower())       # lemon drizzle cake
print(cake.title())       # Lemon Drizzle Cake
print(cake.capitalize())  # Lemon drizzle cake
```

`title()` capitalizes the first letter of **every word**. `capitalize()` capitalizes only the **first letter of the whole string** and makes the rest lowercase.

Here's the big idea: strings are **immutable**. They can never change. A method doesn't edit the original string; it hands you a brand-new one:

```python
cake.upper()
print(cake)              # lemon DRIZZLE cake  (unchanged!)
cake = cake.upper()
print(cake)              # LEMON DRIZZLE CAKE
```

If you want to keep the result, store it in a variable, either a new one or the same name again.
=== task
The bakery's sign data is a mess. Using `special` and `shout` from the starter, create four new variables:

| Variable | Value |
|---|---|
| `sign` | `special` in title case |
| `banner` | `special` in upper case |
| `whisper` | `shout` in lower case |
| `note` | `shout` with only its first letter capitalized |

Then print `sign`, `banner`, `whisper`, `note` and finally `special` (to prove it never changed), each on its own line.

Expected output:

```
Cinnamon Swirl Bun
CINNAMON SWIRL BUN
fresh bread daily
Fresh bread daily
cinnamon swirl bun
```
=== hint
Save each result: `sign = special.title()`. Which method lowercases everything except the very first letter?
=== starter
special = "cinnamon swirl bun"
shout = "FRESH BREAD daily"

# Your code here

=== solution
special = "cinnamon swirl bun"
shout = "FRESH BREAD daily"

sign = special.title()
banner = special.upper()
whisper = shout.lower()
note = shout.capitalize()

print(sign)
print(banner)
print(whisper)
print(note)
print(special)
=== tests
expr | sign and banner are built from special | sign == "Cinnamon Swirl Bun" and banner == "CINNAMON SWIRL BUN"
expr | whisper and note are built from shout | whisper == "fresh bread daily" and note == "Fresh bread daily"
code | Uses title() and capitalize() | /\.title\s*\(\s*\)[\s\S]*\.capitalize\s*\(\s*\)|\.capitalize\s*\(\s*\)[\s\S]*\.title\s*\(\s*\)/
output | Prints the five lines | Cinnamon Swirl Bun\nCINNAMON SWIRL BUN\nfresh bread daily\nFresh bread daily\ncinnamon swirl bun
=== quiz
? What does this print?
```python
pet = "luna"
pet.upper()
print(pet)
```
- `LUNA`
+ `luna`
- `Luna`
> `upper()` returns a new string, but nobody stored it. Strings are immutable, so `pet` is still `"luna"`.

? What does `"hello WORLD".capitalize()` give?
- `"Hello WORLD"`
- `"Hello World"`
+ `"Hello world"`
- `"HELLO WORLD"`
> `capitalize()` uppercases the first character and lowercases all the rest.

? Which method turns `"pine forest trail"` into `"Pine Forest Trail"`?
- `capitalize()`
+ `title()`
- `upper()`
> `title()` capitalizes the first letter of every word. `capitalize()` would only change the first word.
