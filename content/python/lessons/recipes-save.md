---
title: Step 4: Save New Recipes
kind: theory_practice
xp: 15
---
=== theory
A recipe box that forgets new recipes isn't much use. The last step closes the loop: **load** the file, **change** the list, **save** it back with `json.dump`.

```python
import json

with open("roster.json", "w") as f:
    json.dump(players, f, indent=2)
```

Opening with `"w"` replaces the whole file, which is exactly what you want here: the list in memory is the complete, up-to-date box.

Before saving, guard the data. Two recipes with the same name would make `find_recipe()` ambiguous, so `add_recipe()` refuses duplicates by raising a `ValueError`, just like your step 3 functions. Reloading the file at the end is a quick way to prove the save worked.
=== task
Below the `# Step 4` comment:

1. Write `add_recipe(recipes, recipe)`: if a recipe with the same `name` is already in `recipes`, raise `ValueError` with the message `<name> is already in the box`. Otherwise append `recipe` to the list.
2. Write `save_recipes(filename, recipes)` that writes the list to the file with `json.dump` and `indent=2`.
3. Loop over `[smoothie, pancakes_again]`. Add each one to `box` and print `Added <name>`, or print `Error: <message>` if it raises a `ValueError`.
4. Save `box` to `recipes.json`, then reload the file with `load_recipes` and print `Saved <count> recipes`.

The last three lines of the output should be:

```
Added Berry Smoothie
Error: Pancakes is already in the box
Saved 5 recipes
```

so the full expected output is:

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
Added Berry Smoothie
Error: Pancakes is already in the box
Saved 5 recipes
```
=== hint
Collect the existing names with a comprehension, `[r["name"] for r in recipes]`, and check `recipe["name"] in` that list. Print `Added ...` inside the `try`, right after `add_recipe()` succeeds.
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

# Step 4: write add_recipe() and save_recipes(), add the new recipes and save the box
smoothie = {
    "name": "Berry Smoothie",
    "servings": 2,
    "tags": ["breakfast", "vegan"],
    "ingredients": {"banana": 1, "berries": 150, "oat milk": 250},
}
pancakes_again = {
    "name": "Pancakes",
    "servings": 2,
    "tags": ["breakfast"],
    "ingredients": {"flour": 100, "milk": 150, "egg": 1},
}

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

smoothie = {
    "name": "Berry Smoothie",
    "servings": 2,
    "tags": ["breakfast", "vegan"],
    "ingredients": {"banana": 1, "berries": 150, "oat milk": 250},
}
pancakes_again = {
    "name": "Pancakes",
    "servings": 2,
    "tags": ["breakfast"],
    "ingredients": {"flour": 100, "milk": 150, "egg": 1},
}


def add_recipe(recipes, recipe):
    if recipe["name"] in [r["name"] for r in recipes]:
        raise ValueError(f"{recipe['name']} is already in the box")
    recipes.append(recipe)


def save_recipes(filename, recipes):
    with open(filename, "w") as f:
        json.dump(recipes, f, indent=2)


for recipe in [smoothie, pancakes_again]:
    try:
        add_recipe(box, recipe)
        print(f"Added {recipe['name']}")
    except ValueError as error:
        print(f"Error: {error}")

save_recipes("recipes.json", box)
print(f"Saved {len(load_recipes('recipes.json'))} recipes")
=== tests
output | Prints the whole Recipe Box run | Recipe Box: 4 recipes\n1. Pancakes (serves 4)\n2. Tomato Soup (serves 2)\n3. Veggie Omelette (serves 1)\n4. Banana Bread (serves 8)\nWith egg: Pancakes, Veggie Omelette, Banana Bread\nBreakfast: Pancakes, Veggie Omelette\nVegan: Tomato Soup\nPancakes for 6:\n  flour: 300.0\n  milk: 450.0\n  egg: 3.0\nError: Servings must be at least 1\nError: No recipe called Lasagne\nAdded Berry Smoothie\nError: Pancakes is already in the box\nSaved 5 recipes
expr | recipes.json now holds five recipes, the smoothie last | [r["name"] for r in __import__("json").loads(open("recipes.json").read())] == ["Pancakes", "Tomato Soup", "Veggie Omelette", "Banana Bread", "Berry Smoothie"]
expr | add_recipe() appends a new recipe | (lambda b: (add_recipe(b, {"name": "Chili"}), [r["name"] for r in b])[1] == ["Stew", "Chili"])([{"name": "Stew"}])
expr | add_recipe() refuses a duplicate name | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^Stew is already in the box$", add_recipe, [{"name": "Stew"}], {"name": "Stew"}) is None
expr | save_recipes() writes indented JSON | (save_recipes("picnic.json", [{"name": "Dip"}]), open("picnic.json").read())[1] == '[\n  {\n    "name": "Dip"\n  }\n]'
code | Saves with json.dump | /json\.dump\s*\(/
