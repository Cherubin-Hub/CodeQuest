---
title: Recap: Type Hints
kind: mastery
---
=== theory
Your typing toolkit so far:

- `name: str` and `-> float` annotate variables, parameters and results. Python stores them but never enforces them.
- `list[int]`, `dict[str, float]`, `tuple[int, ...]` and `X | None` describe collections and "maybe" values.
- `TypedDict` gives dict records a shape, and `Protocol` describes objects by their methods.
- `def f[T](...)` and `class Box[T]` keep types linked in generic code.

Let's fully annotate a small hiking module.
=== task
The starter's hiking code works, but it has no hints. Annotate it fully and add one function:

1. Define a TypedDict `Trail` with `name: str`, `km: float` and `climb_m: int`, and annotate `trails: list[Trail]`.
2. Annotate `difficulty(trail: Trail) -> str` and `find(trails: list[Trail], name: str) -> Trail | None`.
3. Write `group_by_difficulty(trails: list[Trail]) -> dict[str, list[str]]`. It maps each difficulty to the names of its trails, in list order. Only difficulties that occur appear, in the order they first occur.
4. Before the given `for` loop, print each group as `"<difficulty>: <names joined by ', '>"`.

Expected output:

```
moderate: Fox Ridge
hard: Eagle Pass
easy: Mill Loop, Birch Walk
Mill Loop: easy
Lost Lake: not found
```
=== hint
In `group_by_difficulty()`, use `groups.setdefault(level, [])`, or check `if level not in groups:` before appending.
=== starter
trails = [
    {"name": "Fox Ridge", "km": 6.5, "climb_m": 220},
    {"name": "Eagle Pass", "km": 12.0, "climb_m": 650},
    {"name": "Mill Loop", "km": 3.2, "climb_m": 40},
    {"name": "Birch Walk", "km": 4.0, "climb_m": 60},
]


def difficulty(trail):
    score = trail["km"] + trail["climb_m"] / 100
    if score >= 15:
        return "hard"
    if score >= 8:
        return "moderate"
    return "easy"


def find(trails, name):
    for trail in trails:
        if trail["name"] == name:
            return trail
    return None


# Your code here: group_by_difficulty() and printing the groups

for name in ["Mill Loop", "Lost Lake"]:
    trail = find(trails, name)
    if trail is None:
        print(f"{name}: not found")
    else:
        print(f"{name}: {difficulty(trail)}")
=== solution
from typing import TypedDict


class Trail(TypedDict):
    name: str
    km: float
    climb_m: int


trails: list[Trail] = [
    {"name": "Fox Ridge", "km": 6.5, "climb_m": 220},
    {"name": "Eagle Pass", "km": 12.0, "climb_m": 650},
    {"name": "Mill Loop", "km": 3.2, "climb_m": 40},
    {"name": "Birch Walk", "km": 4.0, "climb_m": 60},
]


def difficulty(trail: Trail) -> str:
    score = trail["km"] + trail["climb_m"] / 100
    if score >= 15:
        return "hard"
    if score >= 8:
        return "moderate"
    return "easy"


def find(trails: list[Trail], name: str) -> Trail | None:
    for trail in trails:
        if trail["name"] == name:
            return trail
    return None


def group_by_difficulty(trails: list[Trail]) -> dict[str, list[str]]:
    groups: dict[str, list[str]] = {}
    for trail in trails:
        groups.setdefault(difficulty(trail), []).append(trail["name"])
    return groups


for level, names in group_by_difficulty(trails).items():
    print(f"{level}: {', '.join(names)}")

for name in ["Mill Loop", "Lost Lake"]:
    trail = find(trails, name)
    if trail is None:
        print(f"{name}: not found")
    else:
        print(f"{name}: {difficulty(trail)}")
=== tests
expr | Trail is a TypedDict with the right fields | __import__("typing").is_typeddict(Trail) and __import__("typing").get_type_hints(Trail) == {"name": str, "km": float, "climb_m": int}
expr | difficulty() and find() are annotated | difficulty.__annotations__ == {"trail": Trail, "return": str} and find.__annotations__ == {"trails": list[Trail], "name": str, "return": Trail | None}
expr | group_by_difficulty() is annotated | group_by_difficulty.__annotations__ == {"trails": list[Trail], "return": dict[str, list[str]]}
expr | group_by_difficulty() groups names in order | group_by_difficulty([{"name": "A", "km": 20.0, "climb_m": 0}, {"name": "B", "km": 1.0, "climb_m": 0}, {"name": "C", "km": 2.0, "climb_m": 0}]) == {"hard": ["A"], "easy": ["B", "C"]}
code | Annotates the trails list | /trails\s*:\s*list\[\s*Trail\s*\]\s*=/
output | Prints the groups and the searches | moderate: Fox Ridge\nhard: Eagle Pass\neasy: Mill Loop, Birch Walk\nMill Loop: easy\nLost Lake: not found
