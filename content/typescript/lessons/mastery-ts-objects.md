---
title: Mastery Challenge
kind: mastery
---
=== theory
The kitchen needs a recipe book that can't be scribbled on by accident! Combine a type alias, an optional property and `readonly` to describe recipes safely, then pick out the quick ones for a busy weeknight.
=== task
1. Create a type alias `Recipe` with: `readonly id: number`, `title: string`, `minutes: number`, `vegetarian: boolean`, and an optional `tip: string`.
2. Annotate `cookbook` as `readonly Recipe[]`.
3. Write `quickRecipes(recipes: readonly Recipe[], maxMinutes: number): Recipe[]` that returns the recipes taking `maxMinutes` or less.
4. Write `recipeLine(recipe: Recipe): string` that returns `"#<id> <title> (<minutes> min)"`, followed by `" [veg]"` if vegetarian, followed by `" - tip: <tip>"` if there is a tip.

The starter prints the quick recipes, so the program should print:
```
#1 Miso Soup (15 min) [veg] - tip: Add the miso last
#3 Avocado Toast (10 min) [veg]
#5 Tuna Melt (12 min)
```
=== hint
Build the line step by step: `let line = ...;` then `if (recipe.vegetarian) { line += " [veg]"; }` and the same for `tip`. `filter` works on readonly arrays and returns a normal array.
=== starter
// 1. Create the Recipe type alias

// 2. Annotate cookbook as readonly Recipe[]
const cookbook = [
  { id: 1, title: "Miso Soup", minutes: 15, vegetarian: true, tip: "Add the miso last" },
  { id: 2, title: "Beef Stew", minutes: 120, vegetarian: false },
  { id: 3, title: "Avocado Toast", minutes: 10, vegetarian: true },
  { id: 4, title: "Pad Thai", minutes: 25, vegetarian: false, tip: "Soak the noodles first" },
  { id: 5, title: "Tuna Melt", minutes: 12, vegetarian: false },
];

// 3. Write quickRecipes

// 4. Write recipeLine

quickRecipes(cookbook, 20).forEach((recipe) => {
  console.log(recipeLine(recipe));
});
=== solution
type Recipe = {
  readonly id: number;
  title: string;
  minutes: number;
  vegetarian: boolean;
  tip?: string;
};

const cookbook: readonly Recipe[] = [
  { id: 1, title: "Miso Soup", minutes: 15, vegetarian: true, tip: "Add the miso last" },
  { id: 2, title: "Beef Stew", minutes: 120, vegetarian: false },
  { id: 3, title: "Avocado Toast", minutes: 10, vegetarian: true },
  { id: 4, title: "Pad Thai", minutes: 25, vegetarian: false, tip: "Soak the noodles first" },
  { id: 5, title: "Tuna Melt", minutes: 12, vegetarian: false },
];

function quickRecipes(recipes: readonly Recipe[], maxMinutes: number): Recipe[] {
  return recipes.filter((recipe) => recipe.minutes <= maxMinutes);
}

function recipeLine(recipe: Recipe): string {
  let line = `#${recipe.id} ${recipe.title} (${recipe.minutes} min)`;
  if (recipe.vegetarian) {
    line += " [veg]";
  }
  if (recipe.tip) {
    line += ` - tip: ${recipe.tip}`;
  }
  return line;
}

quickRecipes(cookbook, 20).forEach((recipe) => {
  console.log(recipeLine(recipe));
});
=== tests
output | Prints the quick recipes | #1 Miso Soup (15 min) [veg] - tip: Add the miso last\n#3 Avocado Toast (10 min) [veg]\n#5 Tuna Melt (12 min)
typeok | tip is optional | const salad: Recipe = { id: 9, title: "Salad", minutes: 5, vegetarian: true };
typeerror | A recipe's id can't change | cookbook[0].id = 42;
typeerror | The cookbook can't be changed | cookbook.push(cookbook[0]);
expr | quickRecipes filters by time | quickRecipes(cookbook, 10).length === 1 && quickRecipes(cookbook, 200).length === 5
