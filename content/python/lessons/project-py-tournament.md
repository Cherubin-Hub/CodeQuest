---
title: Final Project: Tournament Manager
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Advanced level**. Pass every requirement and the level is complete!

The Riverside Board Game Club is running its first cup, and the organisers are tired of crossing out scores on a whiteboard. You'll build a **Tournament Manager** that registers competitors, records match results, announces each result as it happens and prints a live standings table with proper tie-breaks.

You start from an almost empty editor. The project pulls together the whole Advanced level:

- **Classes** with `__init__`, methods and **properties** for computed stats
- **Inheritance** and `super()` for seeded competitors, with an overridden `__str__`
- An **Enum** for match outcomes and a frozen **dataclass** for matches
- **Special methods**: `__lt__` for ranking, `__len__` and `__contains__` for the tournament, `__str__` for printing
- A **generator** for the standings
- The **observer pattern** to announce results

A few tips:

1. **Build bottom-up.** Write `Outcome`, then `Competitor`, then `Match`, then `Tournament`. Run your code after each class.
2. **Ranking lives in one place.** Once `__lt__` is right, `sorted()` does the rest. Tuples help: negate the numbers that should sort high-to-low.
3. **Test with your own values.** The checker builds fresh tournaments and competitors, so try a few small cases of your own.
=== task
Build the following:

1. An Enum `Outcome` with `WIN = 3`, `DRAW = 1` and `LOSS = 0`. Each value is the points that outcome earns.
2. A class `Competitor(name)`:
   - stores `name` and an empty list `results`;
   - `record(self, outcome)` appends an `Outcome` to `results`;
   - **properties** `played` (number of results), `points` (sum of the outcomes' values) and `wins` (number of `Outcome.WIN`);
   - `__str__` returns the name.
3. Give `Competitor` an `__lt__(self, other)` that means "ranks above": more `points` first; if tied, more `wins`; if still tied, `name` in alphabetical order. So `sorted(competitors)` gives the standings, best first.
4. A subclass `SeededCompetitor(name, seed)` that calls `super().__init__(name)`, stores `seed`, and whose `__str__` returns `<name> (seed <seed>)`.
5. A **frozen** dataclass `Match` with the fields `home`, `away`, `home_score` and `away_score` (`home` and `away` are names). Add:
   - `outcomes(self)`: returns a tuple `(home outcome, away outcome)`, for example `(Outcome.WIN, Outcome.LOSS)` when home scored more;
   - `__str__`: returns `<home> <home_score>-<away_score> <away>`, for example `Ada 3-1 Bram`.
6. A class `Tournament(name)` that stores `name`, its competitors (a dict from name to competitor works well) and a list `matches`. It has:
   - `add(self, competitor)`: raises `ValueError("Duplicate competitor: <name>")` if that name is already in the tournament;
   - `__len__` (number of competitors) and `__contains__(self, name)`.
7. Results and announcements (the observer pattern):
   - `subscribe(self, callback)` registers a function to call after every match.
   - `play(self, home, away, home_score, away_score)` checks, in this order, raising `ValueError` with these messages: `Unknown competitor: <name>` (check `home`, then `away`), `A competitor can't play themselves`, and `Scores can't be negative`. Then it creates a `Match`, records each side's outcome, appends the match to `matches`, calls every subscriber with the `Match`, and returns it.
8. Standings:
   - `standings(self)` is a **generator** that yields `(place, competitor)` pairs in ranking order, with places starting at 1.
   - a `leader` property returns the top-ranked competitor, or `None` if there are no competitors.
9. A function `announce(match)` that prints `Result: <match>`. Then run this program:

```python
cup = Tournament("Riverside Board Game Cup")
cup.subscribe(announce)
cup.add(SeededCompetitor("Ada", 1))
cup.add(Competitor("Bram"))
cup.add(SeededCompetitor("Cleo", 2))
cup.add(Competitor("Dev"))
try:
    cup.add(Competitor("Ada"))
except ValueError as err:
    print(f"Rejected: {err}")

cup.play("Ada", "Bram", 3, 1)
cup.play("Cleo", "Dev", 2, 2)
cup.play("Bram", "Cleo", 2, 0)
cup.play("Dev", "Ada", 1, 1)
cup.play("Bram", "Dev", 1, 1)
for home, away, home_score, away_score in [
    ("Ada", "Zed", 1, 0),
    ("Bram", "Bram", 2, 1),
    ("Cleo", "Ada", -1, 2),
]:
    try:
        cup.play(home, away, home_score, away_score)
    except ValueError as err:
        print(f"Rejected: {err}")

print(f"{cup.name}: {len(cup)} competitors, {len(cup.matches)} matches")
for place, competitor in cup.standings():
    name = str(competitor)
    print(f"{place}. {name:<14} {competitor.points} pts, {competitor.wins} won, {competitor.played} played")
print(f"Leader: {cup.leader}")
```

Expected output:

```
Rejected: Duplicate competitor: Ada
Result: Ada 3-1 Bram
Result: Cleo 2-2 Dev
Result: Bram 2-0 Cleo
Result: Dev 1-1 Ada
Result: Bram 1-1 Dev
Rejected: Unknown competitor: Zed
Rejected: A competitor can't play themselves
Rejected: Scores can't be negative
Riverside Board Game Cup: 4 competitors, 5 matches
1. Ada (seed 1)   4 pts, 1 won, 2 played
2. Bram           4 pts, 1 won, 3 played
3. Dev            3 pts, 0 won, 3 played
4. Cleo (seed 2)  1 pts, 0 won, 2 played
Leader: Ada (seed 1)
```
=== hint
- In `__lt__`, compare `(-self.points, -self.wins, self.name)` with the same tuple for `other`.
- `Match` is `@dataclass(frozen=True)` with four annotated fields; `outcomes()` needs three cases.
- In `play()`, look the competitors up by name in your dict and call `record()` on each.
- `standings()` can loop over `enumerate(sorted(...), start=1)` and `yield` each pair; `leader` can reuse the same sorted list.
=== starter
# Tournament Manager
from dataclasses import dataclass
from enum import Enum

# 1. Outcome enum

# 2-3. Competitor class

# 4. SeededCompetitor class

# 5. Match dataclass

# 6-8. Tournament class

# 9. announce(match), then the program from the task

=== solution
# Tournament Manager
from dataclasses import dataclass
from enum import Enum


class Outcome(Enum):
    WIN = 3
    DRAW = 1
    LOSS = 0


class Competitor:
    def __init__(self, name):
        self.name = name
        self.results = []

    def record(self, outcome):
        self.results.append(outcome)

    @property
    def played(self):
        return len(self.results)

    @property
    def points(self):
        return sum(outcome.value for outcome in self.results)

    @property
    def wins(self):
        return self.results.count(Outcome.WIN)

    def __lt__(self, other):
        mine = (-self.points, -self.wins, self.name)
        theirs = (-other.points, -other.wins, other.name)
        return mine < theirs

    def __str__(self):
        return self.name


class SeededCompetitor(Competitor):
    def __init__(self, name, seed):
        super().__init__(name)
        self.seed = seed

    def __str__(self):
        return f"{self.name} (seed {self.seed})"


@dataclass(frozen=True)
class Match:
    home: str
    away: str
    home_score: int
    away_score: int

    def outcomes(self):
        if self.home_score > self.away_score:
            return Outcome.WIN, Outcome.LOSS
        if self.home_score < self.away_score:
            return Outcome.LOSS, Outcome.WIN
        return Outcome.DRAW, Outcome.DRAW

    def __str__(self):
        return f"{self.home} {self.home_score}-{self.away_score} {self.away}"


class Tournament:
    def __init__(self, name):
        self.name = name
        self._competitors = {}
        self.matches = []
        self._subscribers = []

    def add(self, competitor):
        if competitor.name in self:
            raise ValueError(f"Duplicate competitor: {competitor.name}")
        self._competitors[competitor.name] = competitor

    def __len__(self):
        return len(self._competitors)

    def __contains__(self, name):
        return name in self._competitors

    def subscribe(self, callback):
        self._subscribers.append(callback)

    def play(self, home, away, home_score, away_score):
        for name in (home, away):
            if name not in self:
                raise ValueError(f"Unknown competitor: {name}")
        if home == away:
            raise ValueError("A competitor can't play themselves")
        if home_score < 0 or away_score < 0:
            raise ValueError("Scores can't be negative")
        match = Match(home, away, home_score, away_score)
        home_result, away_result = match.outcomes()
        self._competitors[home].record(home_result)
        self._competitors[away].record(away_result)
        self.matches.append(match)
        for callback in self._subscribers:
            callback(match)
        return match

    def standings(self):
        ranked = sorted(self._competitors.values())
        for place, competitor in enumerate(ranked, start=1):
            yield place, competitor

    @property
    def leader(self):
        ranked = sorted(self._competitors.values())
        return ranked[0] if ranked else None


def announce(match):
    print(f"Result: {match}")


cup = Tournament("Riverside Board Game Cup")
cup.subscribe(announce)
cup.add(SeededCompetitor("Ada", 1))
cup.add(Competitor("Bram"))
cup.add(SeededCompetitor("Cleo", 2))
cup.add(Competitor("Dev"))
try:
    cup.add(Competitor("Ada"))
except ValueError as err:
    print(f"Rejected: {err}")

cup.play("Ada", "Bram", 3, 1)
cup.play("Cleo", "Dev", 2, 2)
cup.play("Bram", "Cleo", 2, 0)
cup.play("Dev", "Ada", 1, 1)
cup.play("Bram", "Dev", 1, 1)
for home, away, home_score, away_score in [
    ("Ada", "Zed", 1, 0),
    ("Bram", "Bram", 2, 1),
    ("Cleo", "Ada", -1, 2),
]:
    try:
        cup.play(home, away, home_score, away_score)
    except ValueError as err:
        print(f"Rejected: {err}")

print(f"{cup.name}: {len(cup)} competitors, {len(cup.matches)} matches")
for place, competitor in cup.standings():
    name = str(competitor)
    print(f"{place}. {name:<14} {competitor.points} pts, {competitor.wins} won, {competitor.played} played")
print(f"Leader: {cup.leader}")
=== tests
output | Prints the full tournament run | Rejected: Duplicate competitor: Ada\nResult: Ada 3-1 Bram\nResult: Cleo 2-2 Dev\nResult: Bram 2-0 Cleo\nResult: Dev 1-1 Ada\nResult: Bram 1-1 Dev\nRejected: Unknown competitor: Zed\nRejected: A competitor can't play themselves\nRejected: Scores can't be negative\nRiverside Board Game Cup: 4 competitors, 5 matches\n1. Ada (seed 1)   4 pts, 1 won, 2 played\n2. Bram           4 pts, 1 won, 3 played\n3. Dev            3 pts, 0 won, 3 played\n4. Cleo (seed 2)  1 pts, 0 won, 2 played\nLeader: Ada (seed 1)
expr | Outcome is an Enum worth 3, 1 and 0 points | [outcome.value for outcome in Outcome] == [3, 1, 0] and Outcome(1) is Outcome.DRAW
expr | Competitor tracks played, points and wins as properties | isinstance(Competitor.__dict__.get("points"), property) and (lambda c: (c.record(Outcome.WIN), c.record(Outcome.DRAW), c.record(Outcome.LOSS), c.played == 3 and c.points == 4 and c.wins == 1 and str(c) == "Kai")[-1])(Competitor("Kai"))
expr | Competitors rank by points, then wins, then name | (lambda make: [c.name for c in sorted([make("Max", [Outcome.DRAW] * 3), make("Zoe", [Outcome.WIN]), make("Ann", [Outcome.WIN]), make("Ivo", [Outcome.WIN, Outcome.DRAW])])] == ["Ivo", "Ann", "Zoe", "Max"])(lambda name, outs: (lambda c: ([c.record(o) for o in outs], c)[-1])(Competitor(name)))
expr | SeededCompetitor extends Competitor | isinstance(SeededCompetitor("Mo", 4), Competitor) and str(SeededCompetitor("Mo", 4)) == "Mo (seed 4)" and SeededCompetitor("Mo", 4).points == 0 and SeededCompetitor("Mo", 4).seed == 4
expr | Match is a frozen dataclass that knows its outcomes | Match.__dataclass_params__.frozen and Match("A", "B", 2, 1).outcomes() == (Outcome.WIN, Outcome.LOSS) and Match("A", "B", 0, 3).outcomes() == (Outcome.LOSS, Outcome.WIN) and Match("A", "B", 1, 1).outcomes() == (Outcome.DRAW, Outcome.DRAW) and str(Match("Lu", "Ty", 4, 2)) == "Lu 4-2 Ty"
expr | Tournament supports len(), in and refuses duplicates | (lambda t: (t.add(Competitor("A")), len(t) == 1 and "A" in t and "B" not in t and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^Duplicate competitor: A$", t.add, Competitor("A")) is None and len(t) == 1)[-1])(Tournament("T"))
expr | play() records the result, notifies subscribers and returns the Match | (lambda t, seen: (t.add(Competitor("A")), t.add(Competitor("B")), t.subscribe(seen.append), t.play("A", "B", 0, 2) == Match("A", "B", 0, 2) and seen == [Match("A", "B", 0, 2)] and t.matches == seen and [str(c) for _, c in t.standings()] == ["B", "A"])[-1])(Tournament("T"), [])
expr | play() rejects bad matches without recording them | all(__import__("unittest").TestCase().assertRaisesRegex(ValueError, message, cup.play, *args) is None for message, args in [("^Unknown competitor: Q$", ("Q", "Ada", 1, 0)), ("^Unknown competitor: Q$", ("Ada", "Q", 1, 0)), ("^A competitor can't play themselves$", ("Dev", "Dev", 0, 0)), ("^Scores can't be negative$", ("Ada", "Dev", 2, -3))]) and len(cup.matches) == 5
expr | standings() is a generator and leader handles an empty tournament | __import__("inspect").isgeneratorfunction(Tournament.standings) and list(Tournament("Empty").standings()) == [] and Tournament("Empty").leader is None and [place for place, _ in cup.standings()] == [1, 2, 3, 4]
