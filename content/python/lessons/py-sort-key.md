---
title: Sorting with key=
kind: theory_practice
---
=== theory
`sorted()`, `.sort()`, `min()` and `max()` all accept a `key=` argument: a function that's called on **each item** to get the value to compare by.

```python
shelf = ["teapot", "cup", "kettle", "jar"]
print(sorted(shelf, key=len))   # ['cup', 'jar', 'teapot', 'kettle']
```

Sorting is **stable**: items with equal keys keep their original order, which is why `teapot` stays before `kettle`.

For dicts, a lambda picks the field. `reverse=True` flips the order:

```python
crew = [{"name": "Ola", "laps": 12}, {"name": "Finn", "laps": 15}]
fastest = sorted(crew, key=lambda r: r["laps"], reverse=True)
longest = max(crew, key=lambda r: r["laps"])   # Finn's dict
```

To break ties, return a **tuple**. Tuples compare item by item, so the second value only matters when the first ones are equal. Negate a number to sort it high-to-low while the name still goes A to Z:

```python
key=lambda r: (-r["laps"], r["name"])
```

Remember: `sorted()` returns a **new** list, while `list.sort()` changes the list in place and returns `None`.
=== task
A board-game club tracks its players in `players`.

1. Create `by_name`: a new list of the players sorted by `"name"`, A to Z.
2. Write `rank(players)` that returns a new list sorted by `"wins"` from most to fewest. Players with the same wins are ordered by `"name"`, A to Z. Then set `ranking = rank(players)`.
3. Set `fewest_games` to the player dict with the smallest `"games"` value, using `min()` with a key.
4. Sort the `trophies` list **in place** by the length of each name.

The starter prints everything. Expected output:

```
['Ada', 'Bo', 'Mira', 'Theo']
['Theo', 'Ada', 'Mira', 'Bo']
Bo
['medal', 'plaque', 'ribbon', 'gold cup']
```
=== hint
For the ranking, use a key that returns a tuple: `(-p["wins"], p["name"])`. For the trophies, call `.sort()` with `key=len`.
=== starter
players = [
    {"name": "Mira", "wins": 7, "games": 10},
    {"name": "Theo", "wins": 9, "games": 12},
    {"name": "Ada", "wins": 7, "games": 8},
    {"name": "Bo", "wins": 4, "games": 4},
]
trophies = ["gold cup", "medal", "plaque", "ribbon"]

by_name = players  # sort by name


def rank(players):
    # Your code here
    return players


ranking = rank(players)
fewest_games = players[0]  # use min() with a key
# Sort trophies in place by length

print([p["name"] for p in by_name])
print([p["name"] for p in ranking])
print(fewest_games["name"])
print(trophies)
=== solution
players = [
    {"name": "Mira", "wins": 7, "games": 10},
    {"name": "Theo", "wins": 9, "games": 12},
    {"name": "Ada", "wins": 7, "games": 8},
    {"name": "Bo", "wins": 4, "games": 4},
]
trophies = ["gold cup", "medal", "plaque", "ribbon"]

by_name = sorted(players, key=lambda p: p["name"])


def rank(players):
    return sorted(players, key=lambda p: (-p["wins"], p["name"]))


ranking = rank(players)
fewest_games = min(players, key=lambda p: p["games"])
trophies.sort(key=len)

print([p["name"] for p in by_name])
print([p["name"] for p in ranking])
print(fewest_games["name"])
print(trophies)
=== tests
expr | by_name is sorted A to Z | [p["name"] for p in by_name] == ["Ada", "Bo", "Mira", "Theo"]
expr | rank sorts by wins, then name | [p["name"] for p in rank([{"name": "Zed", "wins": 2, "games": 3}, {"name": "Al", "wins": 2, "games": 5}, {"name": "Kim", "wins": 5, "games": 9}])] == ["Kim", "Al", "Zed"]
expr | fewest_games is Bo's dict | fewest_games == {"name": "Bo", "wins": 4, "games": 4}
expr | trophies is sorted in place by length | trophies == ["medal", "plaque", "ribbon", "gold cup"]
code | Uses key= | /key\s*=/
output | Prints the sorted results | ['Ada', 'Bo', 'Mira', 'Theo']\n['Theo', 'Ada', 'Mira', 'Bo']\nBo\n['medal', 'plaque', 'ribbon', 'gold cup']
=== quiz
? What does this print?
```python
print(sorted(["kiwi", "fig", "banana"], key=len))
```
- `['banana', 'fig', 'kiwi']`
+ `['fig', 'kiwi', 'banana']`
- `[3, 4, 6]`
> `key=len` compares the lengths (4, 3, 6), but the list still holds the original strings.

? What does this print?
```python
laps = [3, 1, 2]
print(laps.sort())
```
- `[1, 2, 3]`
+ `None`
- `[3, 1, 2]`
> `.sort()` changes `laps` in place and returns `None`. Use `sorted(laps)` when you want the new list back.

? What does this print?
```python
teams = [("b", 2), ("a", 2), ("c", 5)]
print(sorted(teams, key=lambda t: (-t[1], t[0])))
```
- `[('a', 2), ('b', 2), ('c', 5)]`
- `[('c', 5), ('b', 2), ('a', 2)]`
+ `[('c', 5), ('a', 2), ('b', 2)]`
> The highest number comes first because it's negated. The two teams tied on 2 are then ordered by letter, A to Z.
