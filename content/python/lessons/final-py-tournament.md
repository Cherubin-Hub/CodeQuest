---
title: Final: Tournament Table
kind: mastery
xp: 40
gems: 10
---
=== theory
The sports club's table-football league needs a standings table. Every match result is a line of text like `"Comets 2-1 Rockets"`, and from those lines you'll build a row of stats per team.

The tricky part is the ranking. Teams level on points are separated by **goal difference**, then by **goals scored**, and finally by **name**. A `key` function that returns a tuple handles all four rules at once. Use negative numbers for the "highest first" parts, so a single ascending sort does the job.
=== task
1. Write `parse_result(line)` that turns `"Comets 2-1 Rockets"` into the tuple `("Comets", 2, 1, "Rockets")`: home team, home goals, away goals, away team. Team names are single words.
2. Write `standings(results)` that returns a **sorted list of dicts**, one per team, with the keys `team`, `played`, `won`, `drawn`, `lost`, `scored`, `conceded` and `points`. A win is worth 3 points, a draw 1, a loss 0. Sort by points (highest first), then goal difference (`scored - conceded`, highest first), then goals scored (highest first), then team name (A to Z).
3. Print the table for `results`. The header and each row use these widths:

```python
print(f"{'Team':<9}{'P':>2}{'W':>3}{'D':>3}{'L':>3}{'GD':>4}{'Pts':>5}")
# then for each row, with gd = scored - conceded:
# f"{team:<9}{played:>2}{won:>3}{drawn:>3}{lost:>3}{gd:>4}{points:>5}"
```

Expected output:

```
Team      P  W  D  L  GD  Pts
Comets    3  2  0  1   1    6
Rockets   3  1  1  1   2    4
Meteors   3  1  1  1  -2    4
Orbits    3  0  2  1  -1    2
```
=== hint
Keep a dict of team name to its row dict while you loop, so each team's row is easy to update. Then sort `table.values()` with `key=lambda row: (-row["points"], ...)`.
=== starter
results = [
    "Comets 2-1 Rockets",
    "Meteors 0-0 Orbits",
    "Rockets 3-0 Meteors",
    "Orbits 1-2 Comets",
    "Rockets 1-1 Orbits",
    "Meteors 2-1 Comets",
]


def parse_result(line):
    pass


def standings(results):
    pass


# Print the table

=== solution
results = [
    "Comets 2-1 Rockets",
    "Meteors 0-0 Orbits",
    "Rockets 3-0 Meteors",
    "Orbits 1-2 Comets",
    "Rockets 1-1 Orbits",
    "Meteors 2-1 Comets",
]


def parse_result(line):
    home, score, away = line.split()
    home_goals, away_goals = score.split("-")
    return home, int(home_goals), int(away_goals), away


def new_row(team):
    return {
        "team": team,
        "played": 0,
        "won": 0,
        "drawn": 0,
        "lost": 0,
        "scored": 0,
        "conceded": 0,
        "points": 0,
    }


def record(row, scored, conceded):
    row["played"] += 1
    row["scored"] += scored
    row["conceded"] += conceded
    if scored > conceded:
        row["won"] += 1
        row["points"] += 3
    elif scored == conceded:
        row["drawn"] += 1
        row["points"] += 1
    else:
        row["lost"] += 1


def standings(results):
    table = {}
    for line in results:
        home, home_goals, away_goals, away = parse_result(line)
        for team in (home, away):
            if team not in table:
                table[team] = new_row(team)
        record(table[home], home_goals, away_goals)
        record(table[away], away_goals, home_goals)
    return sorted(
        table.values(),
        key=lambda row: (
            -row["points"],
            -(row["scored"] - row["conceded"]),
            -row["scored"],
            row["team"],
        ),
    )


print(f"{'Team':<9}{'P':>2}{'W':>3}{'D':>3}{'L':>3}{'GD':>4}{'Pts':>5}")
for row in standings(results):
    gd = row["scored"] - row["conceded"]
    print(
        f"{row['team']:<9}{row['played']:>2}{row['won']:>3}{row['drawn']:>3}"
        f"{row['lost']:>3}{gd:>4}{row['points']:>5}"
    )
=== tests
output | Prints the standings table | Team      P  W  D  L  GD  Pts\nComets    3  2  0  1   1    6\nRockets   3  1  1  1   2    4\nMeteors   3  1  1  1  -2    4\nOrbits    3  0  2  1  -1    2
expr | parse_result() splits a result line | parse_result("Owls 4-2 Bats") == ("Owls", 4, 2, "Bats")
expr | standings() builds full rows | standings(["Owls 3-1 Bats"]) == [{"team": "Owls", "played": 1, "won": 1, "drawn": 0, "lost": 0, "scored": 3, "conceded": 1, "points": 3}, {"team": "Bats", "played": 1, "won": 0, "drawn": 0, "lost": 1, "scored": 1, "conceded": 3, "points": 0}]
expr | Ties go to goal difference, then goals scored, then name | [r["team"] for r in standings(["Cats 2-2 Dogs", "Bees 0-0 Ants"])] == ["Cats", "Dogs", "Ants", "Bees"] and [r["team"] for r in standings(["Elk 3-0 Fox", "Fox 1-0 Gnu", "Gnu 1-0 Elk"])] == ["Elk", "Gnu", "Fox"]
code | Sorts with a key function | /key\s*=/
