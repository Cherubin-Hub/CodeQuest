---
title: Mastery Challenge
kind: mastery
---
=== theory
The arcade's high-score machine just dumped a night of results, and the owner wants a report by morning. Your rule for this challenge: **no `for` statements and no `.append()`**. Every result must come from a list, dict or set comprehension, with conditional expressions where you need to choose. Show what one line of Python can do!
=== task
Each row in `scores` is a dict with `"player"`, `"game"` and `"points"`. Build these variables using comprehensions only:

1. `players`: a **sorted list** of the distinct player names (use a set comprehension inside `sorted()`).
2. `big_scores`: the names of players for every row with **5000 points or more**, in row order (duplicates allowed).
3. `best`: a dict mapping each name in `players` to that player's highest points. Hint: `max()` of an inner list comprehension.
4. `ranks`: a dict mapping each name in `players` to `"pro"` if their best score is **9000 or more**, otherwise `"rookie"`.
5. `lines`: a list of strings `"<player>: <best> (<rank>)"`, one per name in `players`.

The starter prints everything. Expected output:

```
['Ivy', 'Nova', 'Rex']
['Nova', 'Ivy', 'Nova', 'Rex']
{'Ivy': 9400, 'Nova': 8200, 'Rex': 6100}
{'Ivy': 'pro', 'Nova': 'rookie', 'Rex': 'rookie'}
Ivy: 9400 (pro)
Nova: 8200 (rookie)
Rex: 6100 (rookie)
```
=== hint
For `best`: `{p: max([row["points"] for row in scores if row["player"] == p]) for p in players}`. Then build `ranks` from `best.items()`.
=== starter
scores = [
    {"player": "Nova", "game": "Pinball", "points": 8200},
    {"player": "Rex", "game": "Racer", "points": 3100},
    {"player": "Ivy", "game": "Pinball", "points": 9400},
    {"player": "Nova", "game": "Racer", "points": 5000},
    {"player": "Ivy", "game": "Racer", "points": 2700},
    {"player": "Rex", "game": "Pinball", "points": 6100},
]

# Use comprehensions only: no for loops and no append calls
players = []
big_scores = []
best = {}
ranks = {}
lines = []

print(players)
print(big_scores)
print(best)
print(ranks)
print("\n".join(lines))
=== solution
scores = [
    {"player": "Nova", "game": "Pinball", "points": 8200},
    {"player": "Rex", "game": "Racer", "points": 3100},
    {"player": "Ivy", "game": "Pinball", "points": 9400},
    {"player": "Nova", "game": "Racer", "points": 5000},
    {"player": "Ivy", "game": "Racer", "points": 2700},
    {"player": "Rex", "game": "Pinball", "points": 6100},
]

players = sorted({row["player"] for row in scores})
big_scores = [row["player"] for row in scores if row["points"] >= 5000]
best = {p: max([row["points"] for row in scores if row["player"] == p]) for p in players}
ranks = {p: "pro" if points >= 9000 else "rookie" for p, points in best.items()}
lines = [f"{p}: {best[p]} ({ranks[p]})" for p in players]

print(players)
print(big_scores)
print(best)
print(ranks)
print("\n".join(lines))
=== tests
expr | players is sorted and distinct | players == ["Ivy", "Nova", "Rex"]
expr | big_scores keeps rows with 5000+ points | big_scores == ["Nova", "Ivy", "Nova", "Rex"]
expr | best holds each player's top score | best == {"Ivy": 9400, "Nova": 8200, "Rex": 6100}
expr | ranks uses the 9000 cut-off | ranks == {"Ivy": "pro", "Nova": "rookie", "Rex": "rookie"}
nocode | No for statements or .append() | /^\s*for\b[^\n]*:\s*$|\.append\s*\(/m
output | Prints the full report | ['Ivy', 'Nova', 'Rex']\n['Nova', 'Ivy', 'Nova', 'Rex']\n{'Ivy': 9400, 'Nova': 8200, 'Rex': 6100}\n{'Ivy': 'pro', 'Nova': 'rookie', 'Rex': 'rookie'}\nIvy: 9400 (pro)\nNova: 8200 (rookie)\nRex: 6100 (rookie)
