---
title: Step 2: Search the Box
kind: theory_practice
xp: 15
---
=== theory
"What can I make with eggs?" is the question every recipe box must answer. Each recipe's `ingredients` is a dict, so `in` checks its **keys**, and `tags` is a list, so `in` checks its items. A comprehension with a filter collects the matches in one line:

```python
games = [
    {"title": "Star Hop", "genres": ["puzzle", "space"]},
    {"title": "Root Rush", "genres": ["racing"]},
]
puzzles = [g["title"] for g in games if "puzzle" in g["genres"]]
print(puzzles)  # ['Star Hop']
```

People type searches in all sorts of ways. Lowercase the search word with `.lower()` before comparing, and "Puzzle" finds the same games as "puzzle".
=== task
Below the `# Step 2` comment:

1. Write `find_by_ingredient(recipes, ingredient)` that returns the **names** of the recipes whose `ingredients` dict has that ingredient as a key.
2. Write `find_by_tag(recipes, tag)` that returns the names of the recipes whose `tags` list contains that tag.
3. Use a list comprehension in each, and lowercase the search word first (everything in the file is already lowercase), so `"Breakfast"` works too.
4. Below your functions, uncomment the three `print()` lines from the starter. They join the names with `", "`.

Full expected output:

```
Recipe Box: 4 recipes
1. Pancakes (serves 4)
2. Tomato Soup (serves 2)
3. Veggie Omelette (serves 1)
4. Banana Bread (serves 8)
With egg: Pancakes, Veggie Omelette, Banana Bread
Breakfast: Pancakes, Veggie Omelette
Vegan: Tomato Soup
```
=== hint
`[recipe["name"] for recipe in recipes if wanted in recipe["ingredients"]]`, where `wanted = ingredient.lower()`.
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

# Step 2: write find_by_ingredient() and find_by_tag(), then print the searches
# print("With egg:", ", ".join(find_by_ingredient(box, "egg")))
# print("Breakfast:", ", ".join(find_by_tag(box, "Breakfast")))
# print("Vegan:", ", ".join(find_by_tag(box, "vegan")))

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


def find_by_ingredient(recipes, ingredient):
    wanted = ingredient.lower()
    return [recipe["name"] for recipe in recipes if wanted in recipe["ingredients"]]


def find_by_tag(recipes, tag):
    wanted = tag.lower()
    return [recipe["name"] for recipe in recipes if wanted in recipe["tags"]]


print("With egg:", ", ".join(find_by_ingredient(box, "egg")))
print("Breakfast:", ", ".join(find_by_tag(box, "Breakfast")))
print("Vegan:", ", ".join(find_by_tag(box, "vegan")))
=== tests
output | Prints the recipes and the three searches | Recipe Box: 4 recipes\n1. Pancakes (serves 4)\n2. Tomato Soup (serves 2)\n3. Veggie Omelette (serves 1)\n4. Banana Bread (serves 8)\nWith egg: Pancakes, Veggie Omelette, Banana Bread\nBreakfast: Pancakes, Veggie Omelette\nVegan: Tomato Soup
expr | find_by_ingredient() checks the ingredient keys | find_by_ingredient(box, "onion") == ["Tomato Soup", "Veggie Omelette"] and find_by_ingredient([{"name": "Tea", "tags": [], "ingredients": {"mint": 5}}], "MINT") == ["Tea"] and find_by_ingredient(box, "cheese") == []
expr | find_by_tag() checks the tags, ignoring case | find_by_tag(box, "SWEET") == ["Pancakes", "Banana Bread"] and find_by_tag([{"name": "Dal", "tags": ["dinner"], "ingredients": {}}], "Dinner") == ["Dal"]
code | Uses a list comprehension | /\[[^\n]*\bfor\s+\w+\s+in\s/
code | Lowercases the search word | /\.lower\s*\(\s*\)/
