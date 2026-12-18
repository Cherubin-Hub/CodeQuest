---
title: JSON Text with the json Module
kind: theory_practice
---
=== theory
**JSON** is the text format programs use to swap data, from web APIs to save files. It looks a lot like Python dicts and lists, with a few differences: `true`/`false`/`null` instead of `True`/`False`/`None`, and only double quotes.

`json.dumps()` ("dump string") turns Python data into JSON text. `json.loads()` ("load string") turns JSON text back into Python data:

```python
import json

pot = {"plant": "Fern", "watered": False, "tag": None}
text = json.dumps(pot)
print(text)          # {"plant": "Fern", "watered": false, "tag": null}

back = json.loads('{"plant": "Ivy", "sizes": [10, 14]}')
print(back["sizes"][1])   # 14
```

`dumps` returns a plain `str`, and `loads` returns real dicts, lists, numbers and bools you can index.

Two options make the text friendlier for humans: `indent=2` puts each item on its own line, indented two spaces, and `sort_keys=True` orders the keys alphabetically:

```python
print(json.dumps({"water": 2, "light": "low"}, indent=2, sort_keys=True))
```

```
{
  "light": "low",
  "water": 2
}
```

Tuples become JSON lists, and dict keys always become strings.
=== task
A space station shares its module data as JSON.

1. Import `json`.
2. Set `compact` to `json.dumps(module)` and print it.
3. Set `pretty` to the same data dumped with `indent=2` and `sort_keys=True`, and print it.
4. Set `data` to `json.loads(incoming)`, then print the first name in its `"crew"` list and its `"docked"` value.
5. Write `crew_count(text)` that takes JSON text of a module and returns how many people are in its `"crew"` list. Print `crew_count(incoming)`.

Expected output:

```
{"name": "Orbit Lab", "crew": ["Sol", "Tam"], "oxygen": 98.5, "docked": true, "visitor": null}
{
  "crew": [
    "Sol",
    "Tam"
  ],
  "docked": true,
  "name": "Orbit Lab",
  "oxygen": 98.5,
  "visitor": null
}
Ren
False
2
```
=== hint
`data["crew"][0]` is the first crew member. In `crew_count`, load the text first, then use `len()`.
=== starter
module = {"name": "Orbit Lab", "crew": ["Sol", "Tam"], "oxygen": 98.5, "docked": True, "visitor": None}
incoming = '{"name": "Dock B", "crew": ["Ren", "Ola"], "oxygen": 91, "docked": false}'

# Your code here
=== solution
import json

module = {"name": "Orbit Lab", "crew": ["Sol", "Tam"], "oxygen": 98.5, "docked": True, "visitor": None}
incoming = '{"name": "Dock B", "crew": ["Ren", "Ola"], "oxygen": 91, "docked": false}'

compact = json.dumps(module)
print(compact)

pretty = json.dumps(module, indent=2, sort_keys=True)
print(pretty)

data = json.loads(incoming)
print(data["crew"][0])
print(data["docked"])


def crew_count(text):
    return len(json.loads(text)["crew"])


print(crew_count(incoming))
=== tests
expr | compact is JSON text of module | isinstance(compact, str) and json.loads(compact) == module and "\n" not in compact
expr | pretty is indented with sorted keys | pretty.startswith('{\n  "crew": [') and pretty.index('"name"') < pretty.index('"oxygen"')
expr | data is the loaded dict | data == {"name": "Dock B", "crew": ["Ren", "Ola"], "oxygen": 91, "docked": False}
expr | crew_count counts the crew in any JSON text | crew_count('{"crew": ["Ada", "Bo", "Cy"]}') == 3 and crew_count('{"crew": []}') == 0
code | Uses json.loads() | /json\.loads\s*\(/
output | Prints the station data | {"name": "Orbit Lab", "crew": ["Sol", "Tam"], "oxygen": 98.5, "docked": true, "visitor": null}\n{\n  "crew": [\n    "Sol",\n    "Tam"\n  ],\n  "docked": true,\n  "name": "Orbit Lab",\n  "oxygen": 98.5,\n  "visitor": null\n}\nRen\nFalse\n2
=== quiz
? What does this print?
```python
import json
print(json.dumps({"open": True, "note": None}))
```
- `{'open': True, 'note': None}`
+ `{"open": true, "note": null}`
- `{"open": "True", "note": "None"}`
> JSON spells booleans and nothing as `true`, `false` and `null`, and always uses double quotes.

? What does this print?
```python
import json
print(type(json.loads("[1, 2, 3]")).__name__)
```
- `str`
+ `list`
- `tuple`
> `loads` turns JSON text into real Python data, so a JSON array becomes a list.

? What does `sort_keys=True` do in `json.dumps()`?
- Sorts the items inside every list
+ Writes the dict keys in alphabetical order
- Removes keys whose value is `null`
> It only changes the order of keys in objects. List order is always kept as it is.
