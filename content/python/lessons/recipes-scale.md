---
title: Step 3: Scale for Your Guests
kind: theory_practice
xp: 15
---
=== theory
Pancakes for 4 is lovely, but what if 6 friends turn up? Scaling multiplies every amount by `new servings / old servings`. A dict comprehension does it in one go, and builds a **new** dict, so the original recipe stays untouched:

```python
potion = {"herbs": 3, "water": 200}
factor = 5 / 2
bigger = {item: round(amount * factor, 1) for item, amount in potion.items()}
print(bigger)  # {'herbs': 7.5, 'water': 500.0}
```

Bad requests deserve clear errors: 0 servings makes no sense, and a recipe that isn't in the box can't be scaled. Your functions `raise ValueError` with a helpful message, and the code that **calls** them decides what to do with it: here, print it and move on to the next request.
=== task
Below the `# Step 3` comment:

1. Write `find_recipe(recipes, name)` that returns the recipe dict with that exact name, or raises `ValueError` with the message `No recipe called <name>`.
2. Write `scale_recipe(recipe, servings)` that returns a **new** dict with the same `name` and `tags`, `servings` set to the new number, and every ingredient amount multiplied by `servings / recipe["servings"]` and rounded to 1 decimal. If `servings` is less than 1, raise `ValueError` with the message `Servings must be at least 1`. Don't change the original recipe.
3. Loop over `requests`. For each `(name, servings)` pair, find and scale the recipe, then print `<name> for <servings>:` followed by one line per ingredient, indented by two spaces: `  <item>: <amount>`. If a `ValueError` happens, print `Error: <message>` instead and carry on.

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
Pancakes for 6:
  flour: 300.0
  milk: 450.0
  egg: 3.0
Error: Servings must be at least 1
Error: No recipe called Lasagne
```
=== hint
Put both calls inside one `try`, and use `except ValueError as error:` to print `f"Error: {error}"`. In `find_recipe`, the `raise` goes after the loop.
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


def find_by_ingredient(recipes, ingredient):
    wanted = ingredient.lower()
    return [recipe["name"] for recipe in recipes if wanted in recipe["ingredients"]]


def find_by_tag(recipes, tag):
    wanted = tag.lower()
    return [recipe["name"] for recipe in recipes if wanted in recipe["tags"]]


print("With egg:", ", ".join(find_by_ingredient(box, "egg")))
print("Breakfast:", ", ".join(find_by_tag(box, "Breakfast")))
print("Vegan:", ", ".join(find_by_tag(box, "vegan")))

# Step 3: write find_recipe() and scale_recipe(), then handle the requests
requests = [("Pancakes", 6), ("Tomato Soup", 0), ("Lasagne", 4)]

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


def find_recipe(recipes, name):
    for recipe in recipes:
        if recipe["name"] == name:
            return recipe
    raise ValueError(f"No recipe called {name}")


def scale_recipe(recipe, servings):
    if servings < 1:
        raise ValueError("Servings must be at least 1")
    factor = servings / recipe["servings"]
    ingredients = {
        item: round(amount * factor, 1)
        for item, amount in recipe["ingredients"].items()
    }
    return {
        "name": recipe["name"],
        "servings": servings,
        "tags": recipe["tags"],
        "ingredients": ingredients,
    }


requests = [("Pancakes", 6), ("Tomato Soup", 0), ("Lasagne", 4)]
for name, servings in requests:
    try:
        scaled = scale_recipe(find_recipe(box, name), servings)
    except ValueError as error:
        print(f"Error: {error}")
        continue
    print(f"{scaled['name']} for {servings}:")
    for item, amount in scaled["ingredients"].items():
        print(f"  {item}: {amount}")
=== tests
output | Prints the scaled recipe and the two errors | Recipe Box: 4 recipes\n1. Pancakes (serves 4)\n2. Tomato Soup (serves 2)\n3. Veggie Omelette (serves 1)\n4. Banana Bread (serves 8)\nWith egg: Pancakes, Veggie Omelette, Banana Bread\nBreakfast: Pancakes, Veggie Omelette\nVegan: Tomato Soup\nPancakes for 6:\n  flour: 300.0\n  milk: 450.0\n  egg: 3.0\nError: Servings must be at least 1\nError: No recipe called Lasagne
expr | scale_recipe() scales every ingredient | scale_recipe({"name": "Tea", "servings": 2, "tags": ["hot"], "ingredients": {"leaf": 4, "water": 500}}, 3) == {"name": "Tea", "servings": 3, "tags": ["hot"], "ingredients": {"leaf": 6.0, "water": 750.0}}
expr | scale_recipe() leaves the original recipe unchanged | (lambda r: (scale_recipe(r, 4), r)[1] == {"name": "Jam", "servings": 2, "tags": [], "ingredients": {"plum": 10}})({"name": "Jam", "servings": 2, "tags": [], "ingredients": {"plum": 10}})
expr | scale_recipe() rejects fewer than 1 serving | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^Servings must be at least 1$", scale_recipe, {"name": "Jam", "servings": 2, "tags": [], "ingredients": {"plum": 10}}, -2) is None
expr | find_recipe() finds a recipe or raises ValueError | find_recipe(box, "Banana Bread")["servings"] == 8 and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^No recipe called Fruit Pie$", find_recipe, box, "Fruit Pie") is None
code | Raises and catches ValueError | /\braise\s+ValueError[\s\S]*except\s+ValueError/
