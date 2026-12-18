---
title: Slicing Lists
kind: theory_practice
---
=== theory
A **slice** grabs a chunk of a list using `list[start:stop:step]`. You get a brand-new list with the items from `start` up to, but **not including**, `stop`.

```python
levels = ["Forest", "Cave", "Desert", "Castle", "Volcano"]
print(levels[1:3])   # ['Cave', 'Desert']
print(levels[:2])    # ['Forest', 'Cave']   (start defaults to 0)
print(levels[3:])    # ['Castle', 'Volcano'] (stop defaults to the end)
print(levels[-2:])   # ['Castle', 'Volcano'] (negative counts from the end)
print(levels[::2])   # ['Forest', 'Desert', 'Volcano'] (every 2nd item)
print(levels[::-1])  # the whole list backwards
```

| Slice | Meaning |
|---|---|
| `[a:b]` | items `a` to `b - 1` |
| `[-n:]` | the last `n` items |
| `[::-1]` | reversed copy |
| `[:]` | a full copy |

Every slice is a **copy**, a brand-new list, so `backup = levels[:]` gives you a separate list: changing `backup` later won't touch `levels`.
=== task
Using the `playlist` list, create:

- `first_three`: the first 3 songs
- `last_two`: the last 2 songs (use a negative index)
- `every_other`: every second song, starting with the first
- `backwards`: the whole playlist reversed
- `backup`: a copy of the playlist made with `[:]`

Then print `first_three`, `last_two`, `every_other` and `backwards`, one per line. Expected output:

```
['Intro', 'Battle', 'Boss']
['Credits', 'Bonus']
['Intro', 'Boss', 'Credits']
['Bonus', 'Credits', 'Victory', 'Boss', 'Battle', 'Intro']
```
=== hint
Leave a number out to use its default: no start means "from the beginning", no stop means "to the end". For the last two songs, start at a negative index. The third number is the step, `playlist[::___]`, and a negative step walks backwards.
=== starter
playlist = ["Intro", "Battle", "Boss", "Victory", "Credits", "Bonus"]

# Your code here
=== solution
playlist = ["Intro", "Battle", "Boss", "Victory", "Credits", "Bonus"]

first_three = playlist[:3]
last_two = playlist[-2:]
every_other = playlist[::2]
backwards = playlist[::-1]
backup = playlist[:]

print(first_three)
print(last_two)
print(every_other)
print(backwards)
=== tests
output | Prints the four slices | ['Intro', 'Battle', 'Boss']\n['Credits', 'Bonus']\n['Intro', 'Boss', 'Credits']\n['Bonus', 'Credits', 'Victory', 'Boss', 'Battle', 'Intro']
code | Uses a negative index in a slice | /\[\s*-\s*\d+\s*:/
code | Uses a step of -1 | /::\s*-\s*1\s*\]/
expr | backup is an equal but separate copy | backup == playlist and backup is not playlist
expr | playlist itself is unchanged | playlist == ["Intro", "Battle", "Boss", "Victory", "Credits", "Bonus"]
=== quiz
? What does this print?
```python
days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
print(days[1:3])
```
- `['Mon', 'Tue', 'Wed']`
- `['Tue', 'Wed', 'Thu']`
+ `['Tue', 'Wed']`
- `['Mon', 'Tue']`
> The slice starts at index 1 (`"Tue"`) and stops just before index 3, so `"Thu"` is not included.

? Which slice gives the last 3 items of a list called `trail`?
- `trail[3:]`
+ `trail[-3:]`
- `trail[:-3]`
- `trail[:3]`
> A negative start counts from the end, and leaving out the stop goes all the way to the end. `trail[:3]` would give the first three.

? What does this print?
```python
seeds = ["basil", "mint"]
spare = seeds[:]
spare.append("sage")
print(seeds)
```
+ `['basil', 'mint']`
- `['basil', 'mint', 'sage']`
- `['sage']`
> `seeds[:]` makes a copy, a separate new list. Adding to the copy leaves the original list alone.
