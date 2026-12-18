---
title: The random Module
kind: theory_practice
---
=== theory
Games need surprises. The `random` module makes them:

```python
import random

snacks = ["popcorn", "pretzels", "grapes"]
print(random.choice(snacks))    # one random item
print(random.randint(1, 6))     # a whole number from 1 to 6, both ends included
random.shuffle(snacks)          # mixes the list itself, returns None
print(snacks)
```

Two things trip people up. `randint(1, 6)` **includes** the 6, unlike `range()`. And `shuffle()` changes the list **in place**: writing `snacks = random.shuffle(snacks)` would leave you with `None`. To keep the original, shuffle a copy made with `snacks[:]`.

These numbers aren't truly random. They come from a formula that starts from a **seed**. Set the seed yourself and you get the same sequence on every run:

```python
random.seed(42)
print(random.randint(1, 100), random.randint(1, 100))
```

Run that twice and you'll see the same two numbers both times. That makes bugs in games and simulations repeatable, and tests possible. Leave the seed out when you want different results every run.
=== task
Set up a board-game night.

1. Right after `import random`, call `random.seed(7)` so every run gives the same night.
2. Set `tonight` to a random game from `games` with `random.choice()`.
3. Write `roll_dice(count)` that returns a list of `count` dice rolls, each a whole number from 1 to 6 made with `random.randint()`.
4. Write `make_teams(names)` that shuffles a **copy** of `names` with `random.shuffle()` (the original list must not change). It returns a tuple of two lists: the first `len(names) // 2` players of the shuffled copy, then the rest. With an odd count, the second team gets the extra player.

The starter prints the plan. Your output depends on the seed, but the first line starts with `Tonight we play`.
=== hint
`shuffled = names[:]`, then `random.shuffle(shuffled)`. Split it with `mid = len(shuffled) // 2` and slicing.
=== starter
import random

games = ["Catan", "Azul", "Carcassonne", "Ticket to Ride"]
players = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay"]

tonight = games[0]  # pick a random game


def roll_dice(count):
    # Your code here
    return []


def make_teams(names):
    # Your code here
    return names, []


team_a, team_b = make_teams(players)
print(f"Tonight we play {tonight}")
print(f"Starting rolls: {roll_dice(3)}")
print(f"Team A: {team_a}")
print(f"Team B: {team_b}")
=== solution
import random

random.seed(7)

games = ["Catan", "Azul", "Carcassonne", "Ticket to Ride"]
players = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay"]

tonight = random.choice(games)


def roll_dice(count):
    return [random.randint(1, 6) for _ in range(count)]


def make_teams(names):
    shuffled = names[:]
    random.shuffle(shuffled)
    mid = len(shuffled) // 2
    return shuffled[:mid], shuffled[mid:]


team_a, team_b = make_teams(players)
print(f"Tonight we play {tonight}")
print(f"Starting rolls: {roll_dice(3)}")
print(f"Team A: {team_a}")
print(f"Team B: {team_b}")
=== tests
expr | tonight is one of the games | tonight in games
expr | roll_dice gives count rolls from 1 to 6 | (lambda rolls: len(rolls) == 300 and set(rolls) == {1, 2, 3, 4, 5, 6})(roll_dice(300)) and roll_dice(0) == []
expr | make_teams splits a copy into two halves | (lambda names: (lambda teams: sorted(teams[0] + teams[1]) == ["a", "b", "c", "d", "e"] and len(teams[0]) == 2 and len(teams[1]) == 3 and names == ["a", "b", "c", "d", "e"])(make_teams(names)))(["a", "b", "c", "d", "e"])
expr | make_teams really shuffles | len({tuple(make_teams(list("abcdefgh"))[0]) for _ in range(20)}) > 1
code | Seeds the generator with 7 | /random\.seed\s*\(\s*7\s*\)/
includes | Announces the game | Tonight we play
=== quiz
? Which values can `random.randint(1, 3)` return?
- Only 1 or 2
+ 1, 2 or 3
- Any number from 0 to 3
> `randint` includes **both** ends, unlike `range(1, 3)`.

? What does this print?
```python
import random
deck = ["ace", "king", "queen"]
print(random.shuffle(deck))
```
- The three cards in a random order
+ `None`
- `["ace", "king", "queen"]`
> `shuffle()` mixes the list in place and returns `None`. Print `deck` afterwards to see the new order.

? Why would you call `random.seed(5)` at the start of a program?
- To make the numbers more random
+ To get the same sequence of "random" results on every run
- To limit random numbers to the range 0 to 5
> The seed is the starting point of the formula. The same seed always produces the same sequence, which makes runs repeatable.
