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
`for place, name in enumerate(racers, start=1):` then `print(f"{place}. {name}")`.
=== starter
racers = ["Luna", "Kai", "Remy", "Juno"]

# Your code here

=== solution
racers = ["Luna", "Kai", "Remy", "Juno"]

for place, name in enumerate(racers, start=1):
    print(f"{place}. {name}")
=== tests
code | Uses enumerate() | /enumerate\s*\(/
code | Starts counting at 1 | /start\s*=\s*1/
output | Prints the numbered results | 1. Luna\n2. Kai\n3. Remy\n4. Juno
