---
title: Step 1: Open the Recipe Box
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **Recipe Box**! Over four steps you'll load recipes from a JSON file, search them, scale them for any number of guests, and save new ones back to the file.

The recipes live in `recipes.json`: a **list of dicts**, one dict per recipe. `json.load()` hands that structure straight back to you:

```python
import json

with open("playlist.json") as f:
    songs = json.load(f)
print(songs[0]["title"])
```

Wrapping the loading in a function keeps the main program short, and you'll reuse it in step 4 to check what you saved.
=== task
`recipes.json` holds four recipes (shown here one per line):

```
[
  {"name": "Pancakes", "servings": 4, "tags": ["breakfast", "sweet"], "ingredients": {"flour": 200, "milk": 300, "egg": 2}},
  {"name": "Tomato Soup", "servings": 2, "tags": ["lunch", "vegan"], "ingredients": {"tomato": 6, "onion": 1, "stock": 500}},
  {"name": "Veggie Omelette", "servings": 1, "tags": ["breakfast"], "ingredients": {"egg": 3, "onion": 1, "pepper": 1}},
  {"name": "Banana Bread", "servings": 8, "tags": ["sweet", "baking"], "ingredients": {"flour": 250, "banana": 3, "egg": 2}}
]
```

1. Import `json` and write `load_recipes(filename)` that returns the list from the file, using `json.load`.
2. Write `list_recipes(recipes)` that prints `Recipe Box: <count> recipes`, then each recipe numbered from 1 as `<n>. <name> (serves <servings>)`.
3. Load `recipes.json` into a variable `box` and call `list_recipes(box)`.

Expected output:

```
Recipe Box: 4 recipes
1. Pancakes (serves 4)
2. Tomato Soup (serves 2)
3. Veggie Omelette (serves 1)
4. Banana Bread (serves 8)
```
=== hint
`for number, recipe in enumerate(recipes, start=1):` and read `recipe["name"]` and `recipe["servings"]`. Inside an f-string, use single quotes for the keys.
=== setup
import json as _json
from pathlib import Path as _Path
_Path("recipes.json").write_text(_json.dumps([
    {"name": "Pancakes", "servings": 4, "tags": ["breakfast", "sweet"], "ingredients": {"flour": 200, "milk": 300, "egg": 2}},
    {"name": "Tomato Soup", "servings": 2, "tags": ["lunch", "vegan"], "ingredients": {"tomato": 6, "onion": 1, "stock": 500}},
    {"name": "Veggie Omelette", "servings": 1, "tags": ["breakfast"], "ingredients": {"egg": 3, "onion": 1, "pepper": 1}},
    {"name": "Banana Bread", "servings": 8, "tags": ["sweet", "baking"], "ingredients": {"flour": 250, "banana": 3, "egg": 2}},
], indent=2))
del _json, _Path
=== starter
# Recipe Box
# Step 1: load recipes.json and list the recipes

=== solution
# Recipe Box
import json


def load_recipes(filename):
    with open(filename) as f:
        return json.load(f)


def list_recipes(recipes):
    print(f"Recipe Box: {len(recipes)} recipes")
    for number, recipe in enumerate(recipes, start=1):
        print(f"{number}. {recipe['name']} (serves {recipe['servings']})")


box = load_recipes("recipes.json")
list_recipes(box)
=== tests
output | Lists the four recipes | Recipe Box: 4 recipes\n1. Pancakes (serves 4)\n2. Tomato Soup (serves 2)\n3. Veggie Omelette (serves 1)\n4. Banana Bread (serves 8)
expr | box holds the recipes from the file | [recipe["name"] for recipe in box] == ["Pancakes", "Tomato Soup", "Veggie Omelette", "Banana Bread"] and box[1]["ingredients"]["stock"] == 500
expr | load_recipes() reads any recipe file | (__import__("pathlib").Path("snacks.json").write_text('[{"name": "Toast", "servings": 1}]'), load_recipes("snacks.json"))[1] == [{"name": "Toast", "servings": 1}]
code | Uses json.load | /json\.load\s*\(/
