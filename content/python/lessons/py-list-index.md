---
title: Indexing Lists
kind: theory_practice
---
=== theory
Every item in a list has a position called its **index**. Python starts counting at **0**, so the first item is at index `0`, the second at `1`, and so on. Put the index in square brackets to grab an item:

```python
planets = ["Mercury", "Venus", "Earth", "Mars"]
print(planets[0])   # Mercury
print(planets[2])   # Earth
```

**Negative indexes** count from the end: `-1` is the last item, `-2` the one before it.

| Item | Mercury | Venus | Earth | Mars |
|---|---|---|---|---|
| Index | 0 | 1 | 2 | 3 |
| Negative | -4 | -3 | -2 | -1 |

Asking for a position that doesn't exist, like `planets[4]`, stops your program with an `IndexError: list index out of range`. A list of 4 items only goes up to index 3!
=== task
Using the `playlist` list:

1. Store the **first** song in `first_song`.
2. Store the **third** song in `third_song`.
3. Store the **last** song in `last_song` using a **negative index**.
4. Print the three variables, one per line.

Expected output:

```
Intro
Victory
Credits
```
=== hint
Counting starts at `0`, so the third song is **not** at index `3`. For the last song, count from the end with a negative number.
=== starter
playlist = ["Intro", "Battle Theme", "Victory", "Credits"]

# Your code here

=== solution
playlist = ["Intro", "Battle Theme", "Victory", "Credits"]

first_song = playlist[0]
third_song = playlist[2]
last_song = playlist[-1]

print(first_song)
print(third_song)
print(last_song)
=== tests
expr | first_song is the first item | first_song == "Intro"
expr | third_song is the third item | third_song == "Victory"
code | Uses a negative index | /playlist\s*\[\s*-1\s*\]/
output | Prints the three songs | Intro\nVictory\nCredits
=== quiz
? What does this print?
```python
trails = ["Ridge", "Creek", "Summit"]
print(trails[1])
```
- `Ridge`
+ `Creek`
- `Summit`
> Indexes start at `0`, so index `1` is the second item.

? With `trails = ["Ridge", "Creek", "Summit"]`, what is `trails[-1]`?
+ `"Summit"`
- `"Ridge"`
- An `IndexError`
> Negative indexes count from the end: `-1` is always the last item.

? With the same three-item `trails` list, what happens with `trails[3]`?
- You get `"Summit"`
- You get `None`
+ The program stops with an `IndexError`
> Three items have the indexes `0`, `1` and `2`. There is no index `3`.
