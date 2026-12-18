---
title: Counting with enumerate()
kind: theory_practice
---
=== theory
Sometimes you want each item **and** its position, for example to number a leaderboard. `enumerate()` gives you both at once. Write **two** loop variables separated by a comma: first the position, then the item.

```python
moves = ["jump", "dash", "slide"]
for i, move in enumerate(moves):
    print(i, move)
```

Output:

```
0 jump
1 dash
2 slide
```

Counting starts at `0`, like indexes. For human-friendly numbering, pass `start=1`:

```python
for number, move in enumerate(moves, start=1):
    print(f"Move {number}: {move}")
```

This prints `Move 1: jump`, `Move 2: dash` and `Move 3: slide`. No manual counter variable needed!
=== task
Use a `for` loop with `enumerate(racers, start=1)` to print the race results as `<place>. <name>`.

Expected output:

```
1. Luna
2. Kai
3. Remy
4. Juno
```
=== hint
Use two loop variables, the place first and then the name: `for ___, ___ in enumerate(racers, start=1):`. Inside the loop, print them with an f-string, with a dot and a space between them.
=== starter
racers = ["Luna", "Kai", "Remy", "Juno"]

# Your code here

=== solution
racers = ["Luna", "Kai", "Remy", "Juno"]

for place, name in enumerate(racers, start=1):
    print(f"{place}. {name}")
=== tests
code | Uses enumerate() | /enumerate\s*\(/
code | Starts counting at 1 | /enumerate\s*\(\s*racers\s*,\s*(start\s*=\s*)?1\s*\)/
output | Prints the numbered results | 1. Luna\n2. Kai\n3. Remy\n4. Juno
=== quiz
? What does this print?
```python
for i, pet in enumerate(["cat", "dog"]):
    print(i, pet)
```
+ `0 cat`, then `1 dog`
- `1 cat`, then `2 dog`
- `cat 0`, then `dog 1`
> Without `start=`, counting starts at `0`. The position comes first, then the item.

? What does `start=1` change in `enumerate(moves, start=1)`?
+ The numbering begins at `1` instead of `0`
- The loop skips the first item
- The loop starts at index `1` of the list
> Every item is still visited. Only the numbers handed to you start at `1`.

? In `for place, name in enumerate(racers):`, what does `place` hold?
+ The position number of the current item
- The current item itself
- The number of items in `racers`
> `enumerate()` hands you two things each round: first the position, then the item. Here the item goes into `name`.
