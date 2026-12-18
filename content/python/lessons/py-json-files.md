---
title: Saving and Loading JSON Files
kind: theory_practice
---
=== theory
You already know `json.dumps()` and `json.loads()`, which turn data into a JSON **string** and back. Their siblings without the `s` work directly with **files**:

| Function | Does |
|---|---|
| `json.dump(data, f)` | writes `data` into the open file `f` |
| `json.load(f)` | reads the file `f` and returns the data |

```python
import json

shelter = {"cats": 4, "dogs": 7}
with open("shelter.json", "w") as f:
    json.dump(shelter, f, indent=2)

with open("shelter.json") as f:
    loaded = json.load(f)
print(loaded["dogs"])
```

Output:

```
7
```

`indent=2` makes the file easy for people to read. Dicts, lists, strings, numbers, booleans and `None` all survive the round trip. That's how apps save settings, scores and progress between runs: load at the start (falling back to a default if the file is missing), change the data, then save it again.
=== task
The arcade keeps its high scores in `scores.json`, which currently holds `{"Nova": 4200, "Pip": 3100}`.

1. Write `load_scores(filename)` that returns the dict from the file with `json.load`, or an empty dict `{}` if the file doesn't exist.
2. Write `save_scores(filename, scores)` that writes `scores` to the file with `json.dump` and `indent=2`.
3. Load `scores.json`, add the player `"Zed"` with `5000`, and save it back to `scores.json`.
4. Load the file again into `reloaded`, then print the number of players, the top player, and the result of `load_scores("nothing.json")`.

Expected output:

```
Players: 3
Top: Zed with 5000
{}
```
=== hint
`max(reloaded, key=reloaded.get)` gives the name with the highest score. Wrap the `with open(...)` in `try` / `except FileNotFoundError`.
=== setup
from pathlib import Path as _Path
_Path("scores.json").write_text('{"Nova": 4200, "Pip": 3100}')
del _Path
=== starter
import json


def load_scores(filename):
    # Your code here
    return {}


def save_scores(filename, scores):
    # Your code here
    pass


# Load, add Zed, save, reload and print

=== solution
import json


def load_scores(filename):
    try:
        with open(filename) as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def save_scores(filename, scores):
    with open(filename, "w") as f:
        json.dump(scores, f, indent=2)


scores = load_scores("scores.json")
scores["Zed"] = 5000
save_scores("scores.json", scores)

reloaded = load_scores("scores.json")
top = max(reloaded, key=reloaded.get)
print(f"Players: {len(reloaded)}")
print(f"Top: {top} with {reloaded[top]}")
print(load_scores("nothing.json"))
=== tests
output | Prints the players, the top score and the missing file | Players: 3\nTop: Zed with 5000\n{}
expr | scores.json was saved with Zed added | __import__("json").loads(open("scores.json").read()) == {"Nova": 4200, "Pip": 3100, "Zed": 5000}
expr | save_scores() writes indented JSON that load_scores() reads back | (save_scores("trial.json", {"Ada": 1}), load_scores("trial.json"), open("trial.json").read())[1:] == ({"Ada": 1}, '{\n  "Ada": 1\n}')
expr | load_scores() returns {} for a missing file | load_scores("ghost.json") == {}
code | Uses json.dump and json.load | /json\.dump\s*\([\s\S]*json\.load\s*\(|json\.load\s*\([\s\S]*json\.dump\s*\(/
=== quiz
? What is the difference between `json.dump` and `json.dumps`?
- `dump` is for dicts, `dumps` is for lists
+ `dump` writes into a file, `dumps` returns a string
- There is none; `dumps` is just an older name
> The `s` stands for "string". `dump(data, f)` needs an open file to write into.

? What does this print?
```python
import json
with open("gear.json", "w") as f:
    json.dump({"tents": 2}, f)
with open("gear.json") as f:
    gear = json.load(f)
print(gear["tents"] + 1)
```
+ `3`
- `21`
- An error, because JSON values come back as strings
> JSON keeps types: the number `2` is saved as a number and loaded back as the int `2`.

? What does `indent=2` change?
- It rounds numbers to 2 decimals
+ It spreads the JSON over several indented lines, so people can read it
- It saves only the first 2 keys
> `indent` only affects layout. The data is the same with or without it.
