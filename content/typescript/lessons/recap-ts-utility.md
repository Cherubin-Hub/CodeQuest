---
title: Recap: Utility Types
kind: mastery
---
=== theory
- `Partial<T>`: every property optional, great for updates.
- `Pick<T, K>` / `Omit<T, K>`: keep only some properties, or drop some.
- `Record<K, V>`: one `V` value for every key in `K`.
- `Readonly<T>` / `Required<T>`: no reassigning, or no missing properties.

Each one builds a new type from one you already have, so they stay in sync. Let's put them to work in a recipe book.
=== task
Using the given `Course` and `Recipe` types, create:
1. `type RecipeDraft = Omit<Recipe, "id">;`
2. `createRecipe(id: number, draft: RecipeDraft): Readonly<Recipe>` that returns `{ id, ...draft }`.
3. `editRecipe(recipe: Readonly<Recipe>, changes: Partial<RecipeDraft>): Readonly<Recipe>` that returns a new recipe with the changes applied.
4. `countByCourse(recipes: Readonly<Recipe>[]): Record<Course, number>` that counts the recipes per course (every course starts at `0`).

The program should print:
`Veggie Curry now takes 25 minutes`
`{ starter: 2, main: 1, dessert: 0 }`
=== hint
For `editRecipe`, spread the old recipe first and the changes second: `{ ...recipe, ...changes }`.
=== starter
type Course = "starter" | "main" | "dessert";

type Recipe = {
  id: number;
  title: string;
  minutes: number;
  course: Course;
};

// Create RecipeDraft, createRecipe, editRecipe and countByCourse here

const soup = createRecipe(1, { title: "Tomato Soup", minutes: 30, course: "starter" });
const salad = createRecipe(2, { title: "Crunchy Salad", minutes: 10, course: "starter" });
const curry = createRecipe(3, { title: "Veggie Curry", minutes: 45, course: "main" });
const quickCurry = editRecipe(curry, { minutes: 25 });

console.log(`${quickCurry.title} now takes ${quickCurry.minutes} minutes`);
console.log(countByCourse([soup, salad, quickCurry]));
=== solution
type Course = "starter" | "main" | "dessert";

type Recipe = {
  id: number;
  title: string;
  minutes: number;
  course: Course;
};

type RecipeDraft = Omit<Recipe, "id">;

function createRecipe(id: number, draft: RecipeDraft): Readonly<Recipe> {
  return { id, ...draft };
}

function editRecipe(recipe: Readonly<Recipe>, changes: Partial<RecipeDraft>): Readonly<Recipe> {
  return { ...recipe, ...changes };
}

function countByCourse(recipes: Readonly<Recipe>[]): Record<Course, number> {
  const counts: Record<Course, number> = { starter: 0, main: 0, dessert: 0 };
  for (const recipe of recipes) {
    counts[recipe.course]++;
  }
  return counts;
}

const soup = createRecipe(1, { title: "Tomato Soup", minutes: 30, course: "starter" });
const salad = createRecipe(2, { title: "Crunchy Salad", minutes: 10, course: "starter" });
const curry = createRecipe(3, { title: "Veggie Curry", minutes: 45, course: "main" });
const quickCurry = editRecipe(curry, { minutes: 25 });

console.log(`${quickCurry.title} now takes ${quickCurry.minutes} minutes`);
console.log(countByCourse([soup, salad, quickCurry]));
=== tests
output | Prints the edit and the counts | Veggie Curry now takes 25 minutes\n{ starter: 2, main: 1, dessert: 0 }
typeok | Edits can change just the title | editRecipe(soup, { title: "Hot Soup" });
typeerror | Drafts can't include an id | createRecipe(9, { id: 9, title: "Toast", minutes: 5, course: "starter" });
typeerror | Recipes are read-only | soup.minutes = 5;
typeerror | Edits are still type-checked | editRecipe(soup, { course: "snack" });
