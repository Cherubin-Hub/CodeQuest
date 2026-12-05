---
title: Step 2: Recipe Pages
kind: theory_practice
xp: 15
---
=== theory
The home page links to `/recipes/lemon-pancakes` and friends, but those pages don't exist yet. One dynamic route handles them all: the folder `app/recipes/[slug]/` matches any slug, and the page reads it from `params`.

Each recipe also deserves its own browser tab title. Because the title depends on the URL, use `generateMetadata` instead of a fixed `metadata` object. It receives the same `params` Promise as the page:

```jsx
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  return { title: recipe.title };
}
```

Calling `getRecipe` twice (here and in the page) is fine: it's a quick data lookup.
=== task
Finish `app/recipes/[slug]/page.jsx`:

1. Export an async `generateMetadata` that returns `{ title: recipe.title }`.
2. Make the page `async`: await `params`, load the recipe with `getRecipe(slug)`, and render inside `<main>`:
   - an `h1` with the recipe's `title`,
   - `<p className="intro">` with its `intro`,
   - `<p className="meta">Ready in {recipe.minutes} minutes</p>`,
   - a `Link` to `/` reading `All recipes`.
=== hint
Start both functions with `const { slug } = await params;` and `const recipe = await getRecipe(slug);`.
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
==> app/page.jsx <==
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

==> app/recipes/[slug]/page.jsx <==
import Link from "next/link";
import { getRecipe } from "@/lib/recipes";

// Step 2: export generateMetadata and show the recipe

export default function RecipePage() {
  return <main></main>;
}
=== solution
==> app/page.jsx <==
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

==> app/recipes/[slug]/page.jsx <==
import Link from "next/link";
import { getRecipe } from "@/lib/recipes";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  return { title: recipe.title };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);

  return (
    <main>
      <h1>{recipe.title}</h1>
      <p className="intro">{recipe.intro}</p>
      <p className="meta">Ready in {recipe.minutes} minutes</p>
      <Link href="/">All recipes</Link>
    </main>
  );
}
=== tests
expr | Clicking a recipe opens its page | (await $click("a[href='/recipes/miso-noodles']"), $path() === "/recipes/miso-noodles" && $text("h1") === "Miso Butter Noodles")
expr | The recipe page shows the intro and time | (await $visit("/recipes/berry-crumble"), $text(".intro") === "Jammy berries under a crunchy oat topping." && $text(".meta") === "Ready in 45 minutes")
expr | The browser title is the recipe title | (await $visit("/recipes/green-shakshuka"), $meta().title === "Green Shakshuka")
expr | All recipes leads back home | (await $visit("/recipes/lemon-pancakes"), await $click("main a[href='/']"), $path() === "/" && $$("li").length === 5)
code | generateMetadata is exported | /export\s+async\s+function\s+generateMetadata/
