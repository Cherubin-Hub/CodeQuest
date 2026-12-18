## Load a JSON list of dicts
```python
import json

def load_recipes(filename):
    with open(filename) as f:
        return json.load(f)

box = load_recipes("recipes.json")
box[0]["name"]                 # 'Pancakes'
box[0]["ingredients"]["egg"]   # 2
```

## Search with a comprehension
```python
def find_by_tag(recipes, tag):
    wanted = tag.lower()       # "Vegan" finds "vegan"
    return [r["name"] for r in recipes if wanted in r["tags"]]
```

| Check | Looks at |
|---|---|
| `"egg" in recipe["ingredients"]` | the dict's keys |
| `"vegan" in recipe["tags"]` | the list's items |

## Scale into a new dict
```python
factor = new_servings / recipe["servings"]
scaled = {item: round(amount * factor, 1)
          for item, amount in recipe["ingredients"].items()}
```

## Raise in helpers, catch in the caller
```python
def find_recipe(recipes, name):
    for recipe in recipes:
        if recipe["name"] == name:
            return recipe
    raise ValueError(f"No recipe called {name}")

try:
    recipe = find_recipe(box, "Lasagne")
except ValueError as error:
    print(f"Error: {error}")
```

## Save the whole box back
```python
def save_recipes(filename, recipes):
    with open(filename, "w") as f:      # "w" replaces the old file
        json.dump(recipes, f, indent=2)
```
