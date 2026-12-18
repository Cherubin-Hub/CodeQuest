---
title: Splitting and Joining Text
kind: theory_practice
---
=== theory
`split()` chops a string into a **list** of pieces. With no argument it splits on any run of whitespace and ignores spaces at the ends:

```python
chant = "  we   want   more "
print(chant.split())        # ['we', 'want', 'more']
```

Give it a separator and it cuts exactly at that text instead:

```python
stages = "Main,Forest,Beach"
print(stages.split(","))    # ['Main', 'Forest', 'Beach']
print("a, b".split(","))    # ['a', ' b']  (the space stays!)
```

`join()` goes the other way: it glues a list of strings together. You call it **on the glue**, and pass the list:

```python
acts = ["DJ Kiwi", "Brass Owls", "Velvet Moth"]
print(" + ".join(acts))     # DJ Kiwi + Brass Owls + Velvet Moth
print("".join(["s", "u", "n"]))  # sun
```

Every item in the list must be a string, or `join()` raises a `TypeError`.

A handy combo: `" ".join(text.split())` squashes any mess of spaces down to single spaces.
=== task
A music festival sent its lineup as one long string.

1. Split `lineup` at the commas into a list called `bands`, then print `<count> bands` using `len()`.
2. Print the bands joined with `" / "` between them.
3. Split `shout` on whitespace (no argument) into a list called `words`, and print `words`.
4. Print `words` joined with `"-"`.

Expected output:

```
4 bands
Neon Owls / The Tidepools / Saffron Sky / Low Orbit
['turn', 'it', 'up']
turn-it-up
```
=== hint
`bands = lineup.split(",")`, and `" / ".join(bands)`: the glue goes before the dot.
=== starter
lineup = "Neon Owls,The Tidepools,Saffron Sky,Low Orbit"
shout = "  turn   it    up  "

# Your code here

=== solution
lineup = "Neon Owls,The Tidepools,Saffron Sky,Low Orbit"
shout = "  turn   it    up  "

bands = lineup.split(",")
print(f"{len(bands)} bands")
print(" / ".join(bands))

words = shout.split()
print(words)
print("-".join(words))
=== tests
expr | bands holds the four band names | bands == ["Neon Owls", "The Tidepools", "Saffron Sky", "Low Orbit"]
expr | words holds the three words | words == ["turn", "it", "up"]
code | Uses split() with no argument | /\.split\s*\(\s*\)/
code | Uses join() | /\.join\s*\(/
output | Prints the lineup and the chant | 4 bands\nNeon Owls / The Tidepools / Saffron Sky / Low Orbit\n['turn', 'it', 'up']\nturn-it-up
=== quiz
? What does this print?
```python
print("red,green,,blue".split(","))
```
- `['red', 'green', 'blue']`
+ `['red', 'green', '', 'blue']`
- `['red', 'green', ',', 'blue']`
> With a separator, `split()` cuts at every comma, so two commas in a row leave an empty string between them.

? What does `"-".join(["x", "y", "z"])` give?
- `"-x-y-z-"`
+ `"x-y-z"`
- `"xyz-"`
> The glue only goes **between** items, never at the ends.

? Why does `", ".join([3, 7, 9])` fail?
- `join()` only works on tuples
+ The items are numbers, and `join()` only accepts strings
- The glue must be a single character
> `join()` raises a `TypeError` for non-string items. Convert them with `str()` first.
