---
title: Nested Comprehensions
kind: theory_practice
---
=== theory
A comprehension can have **two** `for` parts. They run in the same order as nested loops, outer first. This flattens a list of lists:

```python
tanks = [["clownfish", "tang"], ["guppy"], ["tetra", "molly"]]
all_fish = [fish for tank in tanks for fish in tank]
print(all_fish)
```

```
['clownfish', 'tang', 'guppy', 'tetra', 'molly']
```

Read it left to right, like the loops it replaces: `for tank in tanks:`, then `for fish in tank:`, then keep `fish`.

You can also put a comprehension **inside** another one to build a grid, for example a board game:

```python
board = [["." for col in range(3)] for row in range(2)]
print(board)
```

```
[['.', '.', '.'], ['.', '.', '.']]
```

The inner comprehension makes one row; the outer one repeats it, building a **fresh** row list each time, so changing `board[0][0]` doesn't touch `board[1]`.

Nested comprehensions get hard to read quickly. If you need three `for` parts, several conditions, or you have to explain it in a comment, write ordinary nested loops instead. Clear beats clever.
=== task
An aquarium tracks which fish live in each tank.

1. Create `all_fish` by flattening `tanks` with a comprehension that has two `for` parts.
2. Create `species`: the distinct fish in `all_fish`, as a **sorted list**.
3. Write a function `make_grid(rows, cols, fill)` that returns a list of `rows` lists, each holding `cols` copies of `fill`. Use a comprehension inside a comprehension, so every row is a separate list.

The starter prints them. Expected output:

```
['clownfish', 'tang', 'guppy', 'tetra', 'molly', 'guppy']
['clownfish', 'guppy', 'molly', 'tang', 'tetra']
[['~', '~', '~'], ['~', '~', '~']]
```
=== hint
`[fish for tank in tanks for fish in tank]`. For the grid: `[[fill for c in range(cols)] for r in range(rows)]`.
=== starter
tanks = [["clownfish", "tang"], ["guppy"], ["tetra", "molly", "guppy"]]

all_fish = []  # flatten tanks
species = []  # distinct fish, sorted


def make_grid(rows, cols, fill):
    # Your code here
    return []


print(all_fish)
print(species)
print(make_grid(2, 3, "~"))
=== solution
tanks = [["clownfish", "tang"], ["guppy"], ["tetra", "molly", "guppy"]]

all_fish = [fish for tank in tanks for fish in tank]
species = sorted(set(all_fish))


def make_grid(rows, cols, fill):
    return [[fill for c in range(cols)] for r in range(rows)]


print(all_fish)
print(species)
print(make_grid(2, 3, "~"))
=== tests
expr | all_fish flattens the tanks | all_fish == ["clownfish", "tang", "guppy", "tetra", "molly", "guppy"]
expr | species is sorted and distinct | species == ["clownfish", "guppy", "molly", "tang", "tetra"]
expr | make_grid() builds the right shape | make_grid(3, 2, 0) == [[0, 0], [0, 0], [0, 0]] and make_grid(0, 4, 1) == []
expr | Each grid row is a separate list | (lambda g: (g[0].__setitem__(0, "X"), g[1][0] == ".")[1])(make_grid(2, 2, "."))
code | Flattens with two for parts | /\[[^\]]*\bfor\b[^\]]*\bfor\b[^\]]*\]/
output | Prints all three results | ['clownfish', 'tang', 'guppy', 'tetra', 'molly', 'guppy']\n['clownfish', 'guppy', 'molly', 'tang', 'tetra']\n[['~', '~', '~'], ['~', '~', '~']]
=== quiz
? What does this print?
```python
shelves = [[1, 2], [3], [4, 5]]
print([n for shelf in shelves for n in shelf])
```
- `[[1, 2], [3], [4, 5]]`
+ `[1, 2, 3, 4, 5]`
- `[1, 3, 4]`
> The outer `for` walks the shelves and the inner `for` walks each shelf's numbers, so every number lands in one flat list.

? In `[x for row in grid for x in row]`, which `for` runs as the outer loop?
+ `for row in grid`, the first one written
- `for x in row`, the last one written
- They run at the same time
> The `for` parts are read left to right, in the same order you'd nest normal loops.

? When is a plain nested `for` loop the better choice?
- Whenever the result is a list
- Never: comprehensions are always faster and clearer
+ When the comprehension needs several `for` parts and conditions and becomes hard to read
> Comprehensions shine when they are short. Once they need explaining, ordinary loops are easier to read and debug.
