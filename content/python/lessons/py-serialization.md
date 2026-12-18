---
title: Dataclasses to JSON and Back
kind: theory_practice
---
=== theory
`json` only understands dicts, lists, strings, numbers, booleans and `None`. To save a dataclass, turn it into a dict first with `dataclasses.asdict()`. To load it, read the dict and pass its values back to the class.

```python
import json
from dataclasses import asdict, dataclass

@dataclass
class Exhibit:
    name: str
    year: int

text = json.dumps(asdict(Exhibit("Moon Rock", 1969)))
print(text)                       # {"name": "Moon Rock", "year": 1969}

data = json.loads(text)
print(Exhibit(**data))            # Exhibit(name='Moon Rock', year=1969)
```

`asdict` also converts nested dataclasses and copies lists. But JSON from a file or the internet can be **wrong**: a key may be missing or a number may arrive as text. Check it on the way in, in one place:

- a `@classmethod` like `from_dict(cls, data)` that checks keys and converts types,
- `__post_init__` for rules that must hold however the object is made (like "year can't be negative"),
- a clear `ValueError` when something is off, so bad data never gets inside your program.
=== task
Save and load hiking trails.

1. Complete the `Trail` dataclass's `__post_init__`: raise `ValueError("km must be positive")` if `km` is `0` or less.
2. Write the classmethod `Trail.from_dict(data: dict) -> Trail`. If `"name"` or `"km"` is missing, raise `ValueError(f"missing key: {key}")` (check `"name"` first). Otherwise return a `Trail` with `km` converted with `float()` and `tags` taken from `data.get("tags", [])`.
3. `to_json(trails: list[Trail]) -> str`: return `json.dumps` of a list of `asdict()` dicts.
4. `from_json(text: str) -> list[Trail]`: load the JSON and build each trail with `Trail.from_dict`.
5. Run the program in the starter. Expected output:

```
[{"name": "Fern Gully", "km": 4.5, "tags": ["shady"]}, {"name": "Eagle Ridge", "km": 11.0, "tags": []}]
True
Rejected: missing key: km
Rejected: km must be positive
```
=== hint
In `from_dict`, loop over `("name", "km")` and raise as soon as one is `not in data`. Then `return cls(data["name"], float(data["km"]), data.get("tags", []))`.
=== starter
import json
from dataclasses import asdict, dataclass, field


@dataclass
class Trail:
    name: str
    km: float
    tags: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        # Your code here
        pass

    @classmethod
    def from_dict(cls, data: dict) -> "Trail":
        # Your code here
        return cls("?", 1.0)


def to_json(trails: list[Trail]) -> str:
    # Your code here
    return "[]"


def from_json(text: str) -> list[Trail]:
    # Your code here
    return []


trails = [Trail("Fern Gully", 4.5, ["shady"]), Trail("Eagle Ridge", 11.0)]
text = to_json(trails)
print(text)
print(from_json(text) == trails)
for bad in [{"name": "Lost Loop"}, {"name": "Flat Path", "km": 0}]:
    try:
        Trail.from_dict(bad)
    except ValueError as err:
        print(f"Rejected: {err}")
=== solution
import json
from dataclasses import asdict, dataclass, field


@dataclass
class Trail:
    name: str
    km: float
    tags: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.km <= 0:
            raise ValueError("km must be positive")

    @classmethod
    def from_dict(cls, data: dict) -> "Trail":
        for key in ("name", "km"):
            if key not in data:
                raise ValueError(f"missing key: {key}")
        return cls(data["name"], float(data["km"]), data.get("tags", []))


def to_json(trails: list[Trail]) -> str:
    return json.dumps([asdict(trail) for trail in trails])


def from_json(text: str) -> list[Trail]:
    return [Trail.from_dict(item) for item in json.loads(text)]


trails = [Trail("Fern Gully", 4.5, ["shady"]), Trail("Eagle Ridge", 11.0)]
text = to_json(trails)
print(text)
print(from_json(text) == trails)
for bad in [{"name": "Lost Loop"}, {"name": "Flat Path", "km": 0}]:
    try:
        Trail.from_dict(bad)
    except ValueError as err:
        print(f"Rejected: {err}")
=== tests
expr | __post_init__ rejects a trail with no distance | (lambda t: t.assertRaisesRegex(ValueError, "km must be positive", Trail, "Nope", -2) is None and t.assertRaisesRegex(ValueError, "km must be positive", Trail, "Zero", 0) is None)(__import__("unittest").TestCase())
expr | from_dict() reports the first missing key | (lambda t: t.assertRaisesRegex(ValueError, "missing key: name", Trail.from_dict, {"km": 2}) is None and t.assertRaisesRegex(ValueError, "missing key: km", Trail.from_dict, {"name": "Bog"}) is None)(__import__("unittest").TestCase())
expr | from_dict() builds a trail and converts km | Trail.from_dict({"name": "Pine Steps", "km": "7.25"}) == Trail("Pine Steps", 7.25, []) and Trail.from_dict({"name": "Lake Loop", "km": 3, "tags": ["flat"]}).tags == ["flat"]
expr | to_json() and from_json() round-trip trails | from_json(to_json([Trail("Owl Path", 2.0, ["night"])])) == [Trail("Owl Path", 2.0, ["night"])] and __import__("json").loads(to_json([Trail("Owl Path", 2.0)])) == [{"name": "Owl Path", "km": 2.0, "tags": []}]
code | Uses asdict() | /asdict\s*\(/
output | Prints the saved JSON and the rejections | [{"name": "Fern Gully", "km": 4.5, "tags": ["shady"]}, {"name": "Eagle Ridge", "km": 11.0, "tags": []}]\nTrue\nRejected: missing key: km\nRejected: km must be positive
=== quiz
? What does `asdict()` return for `Exhibit("Moon Rock", 1969)`?
- The JSON string `'{"name": "Moon Rock", "year": 1969}'`
+ The dict `{'name': 'Moon Rock', 'year': 1969}`
- A tuple `('Moon Rock', 1969)`
> `asdict` makes a plain dict. You still need `json.dumps` to turn it into JSON text.

? Where is the best place for a rule like "km must be positive" so it holds for **every** `Trail`, however it's created?
- In `to_json`
- In `from_dict` only
+ In `__post_init__`
> `__post_init__` runs after every `__init__`, whether you build the trail directly or through `from_dict`.

? What happens with `Trail(**{"name": "Ridge", "km": 5, "level": "hard"})`?
- The extra `level` key is ignored
+ It raises `TypeError` because `Trail` has no `level` field
- It adds a new `level` attribute
> `**` turns every key into a keyword argument, and the generated `__init__` rejects unknown ones. Checking the data in a `from_dict` method avoids surprises like this.
