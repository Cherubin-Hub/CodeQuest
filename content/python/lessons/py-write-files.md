---
title: Writing Files
kind: theory_practice
---
=== theory
Everything you've printed so far vanishes when the program ends. To **keep** data, write it to a file. `open()` takes a file name and a **mode**: `"w"` to write, `"a"` to append.

```python
with open("readings.txt", "w") as f:
    f.write("Temp: 18C\n")
    f.write("Wind: 12 km/h\n")
```

The `with` block opens the file, hands it to you as `f`, and **closes it automatically** when the block ends, even if something goes wrong inside. Always use it.

Two things to remember:

- `write()` does **not** add a line break. Put `\n` at the end of each line yourself.
- `"w"` creates the file, or **wipes it** if it already exists. `"a"` keeps what's there and adds to the end:

```python
with open("readings.txt", "a") as f:
    f.write("Rain: none\n")
```

Now `readings.txt` holds three lines. Files created in a lesson live in a fresh folder that's emptied before each run.
=== task
The bakery wants a log of today's bakes.

1. Open `bakes.txt` in **write** mode (`"w"`) with a `with` block, and write one line per item in `batches`: `Baked: <item>`.
2. Open `bakes.txt` again in **append** mode (`"a"`) and add the line `Closed at 18:00`.
3. Print `Saved 4 lines`.

Every line in the file must end with `\n`, so the file holds exactly:

```
Baked: croissants
Baked: baguettes
Baked: muffins
Closed at 18:00
```

Expected output:

```
Saved 4 lines
```
=== hint
Loop over `batches` inside the first `with` block and call `f.write(f"Baked: {item}\n")`. The second block uses `open("bakes.txt", "a")`.
=== starter
batches = ["croissants", "baguettes", "muffins"]

# 1. Write one line per batch (mode "w")

# 2. Append the closing line (mode "a")

# 3. Print the confirmation

=== solution
batches = ["croissants", "baguettes", "muffins"]

with open("bakes.txt", "w") as f:
    for item in batches:
        f.write(f"Baked: {item}\n")

with open("bakes.txt", "a") as f:
    f.write("Closed at 18:00\n")

print("Saved 4 lines")
=== tests
expr | bakes.txt holds the four lines | open("bakes.txt").read() == "Baked: croissants\nBaked: baguettes\nBaked: muffins\nClosed at 18:00\n"
code | Opens bakes.txt in write mode with with | /with\s+open\(\s*["']bakes\.txt["']\s*,\s*(mode\s*=\s*)?["']w["']/
code | Opens bakes.txt in append mode | /open\(\s*["']bakes\.txt["']\s*,\s*(mode\s*=\s*)?["']a["']/
output | Prints the confirmation | Saved 4 lines
=== quiz
? What does `notes.txt` contain after this code runs?
```python
with open("notes.txt", "w") as f:
    f.write("Sun")
    f.write("Moon")
```
- `Sun` and `Moon` on two separate lines
+ `SunMoon` on one line
- Only `Moon`, because the second write replaces the first
> `write()` adds exactly the text you give it and no line break, so the two pieces end up side by side.

? A file `log.txt` already holds 10 lines. What happens when you open it with mode `"w"`?
- The new text is added after the 10 lines
+ The old content is erased, and the file starts empty
- Python raises an error because the file exists
> `"w"` always starts from an empty file. Use `"a"` when you want to keep the existing lines.

? Why do we open files with a `with` block?
- It's the only way to choose a mode
- It makes writing faster
+ It closes the file automatically when the block ends, even if an error happens
> The `with` block guarantees the file is closed, so your data is saved and nothing is left open.
