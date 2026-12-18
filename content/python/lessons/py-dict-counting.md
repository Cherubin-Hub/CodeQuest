---
title: Counting with a Dictionary
kind: theory_practice
---
=== theory
"How many of each?" is one of the most common questions in programming, and a dict answers it beautifully. Start with an empty dict, then for each item add 1 to its count:

```python
flavors = ["mint", "lemon", "mint", "berry", "mint"]
counts = {}
for flavor in flavors:
    counts[flavor] = counts.get(flavor, 0) + 1
print(counts)
```

```
{'mint': 3, 'lemon': 1, 'berry': 1}
```

The trick is `counts.get(flavor, 0)`. The first time a flavor shows up, it isn't a key yet, so `get()` returns `0`, and the count becomes `1`. After that, `get()` returns the current count. No `KeyError`, and no `if` needed.

The same pattern **adds up amounts** instead of counting. Just add the amount rather than `1`:

```python
totals[name] = totals.get(name, 0) + minutes
```

The keys end up in the order each one first appeared, which makes the result easy to read.
=== task
An arcade logs every game played in `plays`.

1. Write `count_plays(games)` that returns a new dict mapping each game to how many times it appears in the list. Use the `get(..., 0) + 1` pattern.
2. Call it on `plays`, store the result in `tally`, and print each pair as `<game>: <count>` by looping over `tally.items()`.

Expected output:

```
Pinball: 3
Racer: 2
Snake: 1
Galaxy: 2
```
=== hint
Inside the loop: `counts[game] = counts.get(game, 0) + 1`. Remember to `return counts` at the end.
=== starter
plays = ["Pinball", "Racer", "Pinball", "Snake", "Galaxy", "Racer", "Pinball", "Galaxy"]


def count_plays(games):
    # Your code here
    pass


# Your code here

=== solution
plays = ["Pinball", "Racer", "Pinball", "Snake", "Galaxy", "Racer", "Pinball", "Galaxy"]


def count_plays(games):
    counts = {}
    for game in games:
        counts[game] = counts.get(game, 0) + 1
    return counts


tally = count_plays(plays)
for game, count in tally.items():
    print(f"{game}: {count}")
=== tests
expr | count_plays() counts each game | count_plays(["Tetra", "Kong", "Tetra"]) == {"Tetra": 2, "Kong": 1}
expr | count_plays() returns {} for no games | count_plays([]) == {}
code | Uses the get(..., 0) pattern | /\.get\s*\(\s*\w+\s*,\s*0\s*\)\s*\+\s*1/
output | Prints the tally | Pinball: 3\nRacer: 2\nSnake: 1\nGalaxy: 2
=== quiz
? What does this print?
```python
counts = {}
for ch in "noon":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
```
- `{'n': 1, 'o': 1}`
+ `{'n': 2, 'o': 2}`
- `{'noon': 1}`
> Looping over a string gives one character at a time, and each `n` and `o` is counted twice.

? Why use `counts.get(item, 0)` instead of `counts[item]` in the counting pattern?
- `get()` is the only way to read numbers from a dict
+ The first time an item appears it isn't a key yet, and `counts[item]` would raise a `KeyError`
- `get()` adds the key to the dict automatically
> `get()` returns `0` for a missing key without changing the dict. The assignment then creates the key.

? How would you add up minutes per player from `(name, minutes)` pairs?
- `totals[name] = totals.get(name, 0) + 1`
+ `totals[name] = totals.get(name, 0) + minutes`
- `totals[name] = minutes`
> Adding `minutes` instead of `1` turns a counter into a running total. Plain assignment would keep only the last value.
