---
title: Mastery Challenge
kind: mastery
---
=== theory
The arcade wants a leaderboard that staff can configure without touching its code: show one game, hide low scores, show the top 2 or the top 5. You'll build it from the pieces of this chapter: factories that return filter functions (closures), `*args` to accept any number of filters, `all()` to check them, and a tuple `key=` for fair tie-breaks.
=== task
Each entry in `scores` is a dict with `"player"`, `"game"`, `"points"` and `"time"` (seconds taken).

1. `make_game_filter(game)` returns a function that takes an entry and returns `True` when its `"game"` equals `game`.
2. `make_min_points(minimum)` returns a function that takes an entry and returns `True` when its `"points"` are **at least** `minimum`.
3. `leaderboard(entries, *filters, top=3)` keeps only the entries that pass **every** filter (with no filters, all entries pass). It sorts them by `"points"` from highest to lowest; equal points go to the **lower** `"time"` first. It returns the first `top` entries as a new list.
4. `format_row(rank, entry)` returns `"<rank>. <player> - <points> pts"`, for example `"1. Rex - 9100 pts"`.

The starter prints three boards. Expected output:

```
1. Rex - 9100 pts
2. Kai - 8200 pts
3. Nova - 8200 pts
---
1. Rex - 9100 pts
2. Kai - 8200 pts
---
1. Lu - 5100 pts
```
=== hint
Inside `leaderboard`, keep entries where `all(check(e) for check in filters)`, then sort with `key=lambda e: (-e["points"], e["time"])` and slice `[:top]`.
=== starter
scores = [
    {"player": "Nova", "game": "Comet Run", "points": 8200, "time": 95},
    {"player": "Rex", "game": "Comet Run", "points": 9100, "time": 120},
    {"player": "Ivy", "game": "Pixel Golf", "points": 4300, "time": 60},
    {"player": "Kai", "game": "Comet Run", "points": 8200, "time": 80},
    {"player": "Lu", "game": "Pixel Golf", "points": 5100, "time": 75},
]


def make_game_filter(game):
    # Your code here
    pass


def make_min_points(minimum):
    # Your code here
    pass


def leaderboard(entries, *filters, top=3):
    # Your code here
    return []


def format_row(rank, entry):
    # Your code here
    pass


def show(board):
    for rank, entry in enumerate(board, start=1):
        print(format_row(rank, entry))


show(leaderboard(scores, make_game_filter("Comet Run")))
print("---")
show(leaderboard(scores, make_min_points(5000), top=2))
print("---")
show(leaderboard(scores, make_game_filter("Pixel Golf"), make_min_points(5000)))
=== solution
scores = [
    {"player": "Nova", "game": "Comet Run", "points": 8200, "time": 95},
    {"player": "Rex", "game": "Comet Run", "points": 9100, "time": 120},
    {"player": "Ivy", "game": "Pixel Golf", "points": 4300, "time": 60},
    {"player": "Kai", "game": "Comet Run", "points": 8200, "time": 80},
    {"player": "Lu", "game": "Pixel Golf", "points": 5100, "time": 75},
]


def make_game_filter(game):
    def check(entry):
        return entry["game"] == game
    return check


def make_min_points(minimum):
    def check(entry):
        return entry["points"] >= minimum
    return check


def leaderboard(entries, *filters, top=3):
    kept = [e for e in entries if all(check(e) for check in filters)]
    kept.sort(key=lambda e: (-e["points"], e["time"]))
    return kept[:top]


def format_row(rank, entry):
    return f"{rank}. {entry['player']} - {entry['points']} pts"


def show(board):
    for rank, entry in enumerate(board, start=1):
        print(format_row(rank, entry))


show(leaderboard(scores, make_game_filter("Comet Run")))
print("---")
show(leaderboard(scores, make_min_points(5000), top=2))
print("---")
show(leaderboard(scores, make_game_filter("Pixel Golf"), make_min_points(5000)))
=== tests
expr | make_game_filter matches one game | make_game_filter("Chess")({"game": "Chess"}) is True and make_game_filter("Chess")({"game": "Go"}) is False
expr | make_min_points includes the minimum | make_min_points(10)({"points": 10}) is True and make_min_points(10)({"points": 9}) is False
expr | Sorts by points, then lower time, with no filters | [e["player"] for e in leaderboard([{"player": "A", "game": "g", "points": 5, "time": 9}, {"player": "B", "game": "g", "points": 7, "time": 3}, {"player": "C", "game": "g", "points": 5, "time": 2}, {"player": "D", "game": "h", "points": 1, "time": 1}], top=10)] == ["B", "C", "A", "D"]
expr | Applies every filter and the top limit | [e["player"] for e in leaderboard([{"player": "A", "game": "g", "points": 5, "time": 9}, {"player": "B", "game": "g", "points": 7, "time": 3}, {"player": "C", "game": "g", "points": 5, "time": 2}, {"player": "D", "game": "h", "points": 9, "time": 1}], lambda e: e["game"] == "g", lambda e: e["points"] < 7, top=1)] == ["C"]
expr | format_row builds the row text | format_row(4, {"player": "Zo", "points": 12}) == "4. Zo - 12 pts"
code | Sorts with key= | /key\s*=/
output | Prints the three boards | 1. Rex - 9100 pts\n2. Kai - 8200 pts\n3. Nova - 8200 pts\n---\n1. Rex - 9100 pts\n2. Kai - 8200 pts\n---\n1. Lu - 5100 pts
