---
title: Step 1: The Recipe List
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first Next.js project! Over four steps you'll build **Sunday Spoon**, a small recipe blog:

1. a home page listing every recipe,
2. a page for each recipe with its own browser title,
3. a shared header and a title template,
4. a friendly 404 and a tag filter.

The recipes live in `lib/recipes.js` (read-only), which plays the role of a database. It exports `getRecipes(tag)` and `getRecipe(slug)`, both async.

Today's step is the home page: an async Server Component that awaits the recipes and links each one to its future page at `/recipes/<slug>` with `next/link`.
=== task
In `app/page.jsx`:

1. Make `Home` `async` and load the recipes with `const recipes = await getRecipes();`.
2. Below the `h1`, render a `ul` with one `li` per recipe (key: `recipe.slug`).
3. Inside each `li`, put a `Link` to `/recipes/<slug>` whose text is the recipe's `title`, followed by `<span>{recipe.minutes} min</span>`.
=== hint
`<Link href={"/recipes/" + recipe.slug}>{recipe.title}</Link> <span>{recipe.minutes} min</span>` inside `recipes.map(...)`.
=== setup
==> lib/recipes.js <==
const recipes = [
  { slug: "lemon-pancakes", title: "Lemon Ricotta Pancakes", tag: "breakfast", minutes: 25, intro: "Fluffy, bright and ready before the coffee is." },
  { slug: "green-shakshuka", title: "Green Shakshuka", tag: "breakfast", minutes: 30, intro: "Eggs baked in a pan of spinach, leeks and herbs." },
  { slug: "miso-noodles", title: "Miso Butter Noodles", tag: "dinner", minutes: 20, intro: "Silky noodles with a salty, nutty sauce." },
  { slug: "chickpea-curry", title: "Chickpea Coconut Curry", tag: "dinner", minutes: 40, intro: "A mild, creamy curry that tastes better the next day." },
  { slug: "berry-crumble", title: "Berry Oat Crumble", tag: "dessert", minutes: 45, intro: "Jammy berries under a crunchy oat topping." },
];

export async function getRecipes(tag) {
  return tag ? recipes.filter((recipe) => recipe.tag === tag) : recipes;
}

export async function getRecipe(slug) {
  return recipes.find((recipe) => recipe.slug === slug) ?? null;
}
=== starter
import Link from "next/link";
import { getRecipes } from "@/lib/recipes";

export default function Home() {
  // Step 1: load the recipes

  return (
    <main>
      <h1>Sunday Spoon</h1>
      {/* Step 1: list the recipes with Links */}
    </main>
  );
}
=== solution
import Link from "next/link";
import { getRecipes } from "@/lib/recipes";

export default async function Home() {
  const recipes = await getRecipes();

  return (
    <main>
      <h1>Sunday Spoon</h1>
      <ul>
        {recipes.map((recipe) => (
          <li key={recipe.slug}>
            <Link href={"/recipes/" + recipe.slug}>{recipe.title}</Link> <span>{recipe.minutes} min</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | All 5 recipes are listed | $$("ul li").length === 5
expr | Each recipe links to /recipes/<slug> | $$("li a").length === 5 && $("li a").getAttribute("href") === "/recipes/lemon-pancakes" && $text("li a") === "Lemon Ricotta Pancakes"
expr | The cooking time is shown | $text("li span") === "25 min" && $text("li:last-child span") === "45 min"
code | The links use next/link | /from\s+["']next\/link["']/
code | The page awaits getRecipes() | /await\s+getRecipes\(/
