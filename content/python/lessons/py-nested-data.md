---
title: Nested Data
kind: theory_practice
---
=== theory
Real data is rarely flat. Two shapes show up everywhere:

**A list of dicts**: many records with the same fields, like rows in a table.

```python
bikes = [
    {"id": 7, "color": "teal", "gears": 21},
    {"id": 9, "color": "red", "gears": 3},
]
print(bikes[1]["color"])   # red
for bike in bikes:
    print(bike["id"], bike["gears"])
```

**A dict of lists**: groups of items filed under a name.

```python
shifts = {"Sat": ["Lin", "Omar"], "Sun": ["Pia"]}
shifts["Sun"].append("Lin")
print(shifts["Sun"])   # ['Pia', 'Lin']
```

Read nested data one step at a time, left to right: `bikes[1]` is a dict, so `bikes[1]["color"]` reads a field from it. `shifts["Sun"]` is a list, so you can `append()` to it.

To **build** a dict of lists, make sure the list exists before you append:

```python
if day not in shifts:
    shifts[day] = []
shifts[day].append(name)
```
=== task
Each trail in `trails` is a dict with `"name"`, `"km"`, `"level"` and `"tags"` (a list).

1. Print `First trail: Fern Loop` by reading the first trail's name.
2. Write `names_with_tag(trails, tag)` that returns a list of the names of trails whose `"tags"` list contains `tag`, in the original order.
3. Write `group_by_level(trails)` that returns a dict of lists: each level maps to the names of the trails at that level, in the original order.
4. Print `Views: ` followed by `names_with_tag(trails, "views")`, then print `group_by_level(trails)`.

Expected output:

```
First trail: Fern Loop
Views: ['Eagle Ridge', 'Lake Path']
{'easy': ['Fern Loop', 'Lake Path'], 'hard': ['Eagle Ridge']}
```
=== hint
`trail["tags"]` is a list, so `tag in trail["tags"]` works. For grouping, create `groups[level] = []` the first time you see a level.
=== starter
trails = [
    {"name": "Fern Loop", "km": 4.5, "level": "easy", "tags": ["shade", "family"]},
    {"name": "Eagle Ridge", "km": 11.0, "level": "hard", "tags": ["views", "rocky"]},
    {"name": "Lake Path", "km": 6.5, "level": "easy", "tags": ["views", "water"]},
]


def names_with_tag(trails, tag):
    # Your code here
    pass


def group_by_level(trails):
    # Your code here
    pass


# Your code here

=== solution
trails = [
    {"name": "Fern Loop", "km": 4.5, "level": "easy", "tags": ["shade", "family"]},
    {"name": "Eagle Ridge", "km": 11.0, "level": "hard", "tags": ["views", "rocky"]},
    {"name": "Lake Path", "km": 6.5, "level": "easy", "tags": ["views", "water"]},
]


def names_with_tag(trails, tag):
    names = []
    for trail in trails:
        if tag in trail["tags"]:
            names.append(trail["name"])
    return names


def group_by_level(trails):
    groups = {}
    for trail in trails:
        level = trail["level"]
        if level not in groups:
            groups[level] = []
        groups[level].append(trail["name"])
    return groups


print(f"First trail: {trails[0]['name']}")
print(f"Views: {names_with_tag(trails, 'views')}")
print(group_by_level(trails))
=== tests
expr | names_with_tag() filters by tag | names_with_tag([{"name": "A", "tags": ["dog"]}, {"name": "B", "tags": []}, {"name": "C", "tags": ["dog", "sun"]}], "dog") == ["A", "C"]
expr | group_by_level() builds a dict of lists | group_by_level([{"name": "X", "level": "mid"}, {"name": "Y", "level": "hard"}, {"name": "Z", "level": "mid"}]) == {"mid": ["X", "Z"], "hard": ["Y"]}
code | Reads a nested value like trails[0]["name"] | /trails\s*\[\s*0\s*\]\s*\[\s*["']name["']\s*\]/
output | Prints the trail summary | First trail: Fern Loop\nViews: ['Eagle Ridge', 'Lake Path']\n{'easy': ['Fern Loop', 'Lake Path'], 'hard': ['Eagle Ridge']}
=== quiz
? What does this print?
```python
team = [{"name": "Ivy", "goals": 4}, {"name": "Sam", "goals": 2}]
print(team[1]["goals"])
```
- `4`
+ `2`
- `Sam`
> `team[1]` is the second dict, and `["goals"]` reads its goals: `2`.

? Given `menu = {"drinks": ["tea", "cocoa"]}`, how do you add `"juice"` to the drinks?
- `menu.append("juice")`
+ `menu["drinks"].append("juice")`
- `menu["drinks"] = "juice"`
> `menu["drinks"]` is the list, so you call `append()` on it. Assigning would replace the whole list with a string.

? Why check `if level not in groups:` before `groups[level].append(name)`?
- To stop the same name from being added twice
+ Because the list for a new level doesn't exist yet, so `groups[level]` would raise a `KeyError`
- Because `append()` only works on empty lists
> The first time a level shows up, you create its empty list. After that, you just append.
