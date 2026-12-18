---
title: Walking Lists Together with zip()
kind: theory_practice
---
=== theory
Often your data lives in **parallel lists**: the item at index 0 in one belongs with the item at index 0 in the other. `zip()` walks them side by side, handing you one tuple per step, which you unpack right in the `for` line:

```python
games = ["Chess", "Go", "Catan"]
players = [2, 2, 4]
for game, count in zip(games, players):
    print(f"{game} needs {count}")
```

```
Chess needs 2
Go needs 2
Catan needs 4
```

`zip()` works with three or more lists too, and it **stops at the shortest** one. Wrap it in `list()` to see the tuples it makes:

```python
print(list(zip(games, players)))   # [('Chess', 2), ('Go', 2), ('Catan', 4)]
```

`enumerate()` also hands out tuples: `(index, item)`. That's why `for i, game in enumerate(games)` works. When the item is itself a tuple, unpack it with parentheses:

```python
for number, (game, count) in enumerate(zip(games, players), start=1):
    print(number, game, count)    # 1 Chess 2 ...
```
=== task
An aquarium keeps its data in three parallel lists.

1. Loop over `tanks`, `fish_counts` and `temps` together with `zip()` and print `<tank>: <count> fish at <temp> C` for each tank.
2. Create `pairs`, a **list** of `(tank, count)` tuples made with `zip()`, and print `pairs[1]`.
3. Loop over `enumerate(pairs, start=1)`, unpacking each step as `stop, (tank, count)`. For every tank with **more than 40** fish, print `Stop <stop>: feed <tank> twice`.

Expected output:

```
Reef: 48 fish at 26.0 C
Kelp Forest: 23 fish at 14.5 C
Jellies: 120 fish at 18.0 C
Shark Lagoon: 9 fish at 25.5 C
('Kelp Forest', 23)
Stop 1: feed Reef twice
Stop 3: feed Jellies twice
```
=== hint
`pairs = list(zip(tanks, fish_counts))`. Then `for stop, (tank, count) in enumerate(pairs, start=1):`.
=== starter
tanks = ["Reef", "Kelp Forest", "Jellies", "Shark Lagoon"]
fish_counts = [48, 23, 120, 9]
temps = [26.0, 14.5, 18.0, 25.5]

# Your code here

=== solution
tanks = ["Reef", "Kelp Forest", "Jellies", "Shark Lagoon"]
fish_counts = [48, 23, 120, 9]
temps = [26.0, 14.5, 18.0, 25.5]

for tank, count, temp in zip(tanks, fish_counts, temps):
    print(f"{tank}: {count} fish at {temp} C")

pairs = list(zip(tanks, fish_counts))
print(pairs[1])

for stop, (tank, count) in enumerate(pairs, start=1):
    if count > 40:
        print(f"Stop {stop}: feed {tank} twice")
=== tests
expr | pairs is a list of (tank, count) tuples | pairs == [("Reef", 48), ("Kelp Forest", 23), ("Jellies", 120), ("Shark Lagoon", 9)]
code | Uses zip() | /\bzip\s*\(/
code | Unpacks nested tuples from enumerate() | /for\s+\w+\s*,\s*\(\s*\w+\s*,\s*\w+\s*\)\s+in\s+enumerate\s*\(/
output | Prints the tanks and the feeding stops | Reef: 48 fish at 26.0 C\nKelp Forest: 23 fish at 14.5 C\nJellies: 120 fish at 18.0 C\nShark Lagoon: 9 fish at 25.5 C\n('Kelp Forest', 23)\nStop 1: feed Reef twice\nStop 3: feed Jellies twice
=== quiz
? What does this print?
```python
print(list(zip([1, 2, 3], ["a", "b"])))
```
- `[(1, 'a'), (2, 'b'), (3, None)]`
+ `[(1, 'a'), (2, 'b')]`
- An error, because the lists have different lengths
> `zip()` stops as soon as the shortest list runs out.

? What does this print?
```python
print(list(enumerate(["oak", "elm"])))
```
- `['oak', 'elm']`
- `[(1, 'oak'), (2, 'elm')]`
+ `[(0, 'oak'), (1, 'elm')]`
> `enumerate()` produces `(index, item)` tuples, counting from 0 unless you pass `start`.

? In `for name, score in zip(names, scores):`, what are `name` and `score` on each step?
- The whole `names` list and the whole `scores` list
+ One name and the score at the same position
- A tuple and its length
> Each step `zip()` gives one tuple like `("Ada", 90)`, which is unpacked into the two names.
