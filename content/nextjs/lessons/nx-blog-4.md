---
title: Step 4: 404 Page and Tag Filter
kind: theory_practice
xp: 15
---
=== theory
Two finishing touches for Sunday Spoon.

**Unknown recipes.** Right now `/recipes/toast` crashes, because `getRecipe` returns `null`. Call `notFound()` from `next/navigation` when the recipe is missing, and add a `not-found.jsx` beside the page to show a friendly message (the header from the layout stays). `generateMetadata` should cope with `null` too.

**Filtering by tag.** The home page can read `?tag=dinner` from `searchParams` (a Promise) and pass it to `getRecipes(tag)`, which already filters for you:

```jsx
export default async function Home({ searchParams }) {
  const { tag } = await searchParams;
  const recipes = await getRecipes(tag);
  // ...
}
```

Links like `/?tag=dessert` switch the filter, and the URL stays shareable.
=== task
1. In `app/recipes/[slug]/page.jsx`: call `notFound()` in the page when the recipe is missing, and make `generateMetadata` return `{ title: "Recipe not found" }` in that case.
2. Create `app/recipes/[slug]/not-found.jsx` rendering an `h1` `Recipe not found` and a `Link` to `/` reading `Back to all recipes`.
3. In `app/page.jsx`: await `searchParams`, read `tag` and call `getRecipes(tag)`. Above the `ul`, add `<nav className="tags">` with Links `All` → `/`, `Breakfast` → `/?tag=breakfast`, `Dinner` → `/?tag=dinner`, `Dessert` → `/?tag=dessert`.
=== hint
`import { notFound } from "next/navigation";` then `if (!recipe) notFound();` right after loading the recipe in the page.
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
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: { default: "Sunday Spoon", template: "%s | Sunday Spoon" },
  description: "Easy home cooking, one recipe at a time.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link href="/">Sunday Spoon</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getRecipes } from "@/lib/recipes";

export default async function Home() {
  // Step 4: read the tag from searchParams and pass it to getRecipes
  const recipes = await getRecipes();

  return (
    <main>
      <h1>Sunday Spoon</h1>
      {/* Step 4: add the tag links */}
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
  // Step 4: handle a missing recipe
  return { title: recipe.title };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  // Step 4: call notFound() when the recipe is missing

  return (
    <main>
      <h1>{recipe.title}</h1>
      <p className="intro">{recipe.intro}</p>
      <p className="meta">Ready in {recipe.minutes} minutes</p>
      <Link href="/">All recipes</Link>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: { default: "Sunday Spoon", template: "%s | Sunday Spoon" },
  description: "Easy home cooking, one recipe at a time.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link href="/">Sunday Spoon</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getRecipes } from "@/lib/recipes";

export default async function Home({ searchParams }) {
  const { tag } = await searchParams;
  const recipes = await getRecipes(tag);

  return (
    <main>
      <h1>Sunday Spoon</h1>
      <nav className="tags">
        <Link href="/">All</Link>
        <Link href="/?tag=breakfast">Breakfast</Link>
        <Link href="/?tag=dinner">Dinner</Link>
        <Link href="/?tag=dessert">Dessert</Link>
      </nav>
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
import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/recipes";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  return { title: recipe ? recipe.title : "Recipe not found" };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) notFound();

  return (
    <main>
      <h1>{recipe.title}</h1>
      <p className="intro">{recipe.intro}</p>
      <p className="meta">Ready in {recipe.minutes} minutes</p>
      <Link href="/">All recipes</Link>
    </main>
  );
}

==> app/recipes/[slug]/not-found.jsx <==
import Link from "next/link";

export default function RecipeNotFound() {
  return (
    <main>
      <h1>Recipe not found</h1>
      <Link href="/">Back to all recipes</Link>
    </main>
  );
}
=== tests
expr | An unknown recipe shows the custom 404 page | (await $visit("/recipes/toast"), $text("h1") === "Recipe not found" && $text("header a") === "Sunday Spoon")
expr | The 404 page has a proper title and a way back | (await $visit("/recipes/toast"), $meta().title === "Recipe not found | Sunday Spoon" && (await $click("main a[href='/']"), $path() === "/"))
expr | ?tag=dinner shows only dinner recipes | (await $visit("/?tag=dinner"), $$("ul li").length === 2 && $text("li a") === "Miso Butter Noodles")
expr | The tag links switch the filter | (await $click("nav.tags a[href='/?tag=dessert']"), $url() === "/?tag=dessert" && $$("ul li").length === 1 && (await $click("nav.tags a[href='/']"), $$("ul li").length === 5))
code | The page awaits searchParams | /await\s+searchParams/
