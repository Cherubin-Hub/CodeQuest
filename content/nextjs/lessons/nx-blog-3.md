---
title: Step 3: Header and Title Template
kind: theory_practice
xp: 15
---
=== theory
Sunday Spoon works, but every page stands alone: there's no shared header, and tab titles don't mention the blog.

Both fixes live in the **root layout**, `app/layout.jsx`. It wraps every page, so a header placed there appears everywhere and stays put while you navigate. Its `metadata` can also set a **title template**:

```jsx
export const metadata = {
  title: { default: "Sunday Spoon", template: "%s | Sunday Spoon" },
};
```

Pages without their own title get the `default`. Pages that set a title (like your recipe pages via `generateMetadata`) have it dropped into `%s`, so `Green Shakshuka` becomes `Green Shakshuka | Sunday Spoon`, with no change to the recipe page itself.
=== task
Complete `app/layout.jsx`:

1. Export `metadata` with `title: { default: "Sunday Spoon", template: "%s | Sunday Spoon" }` and `description: "Easy home cooking, one recipe at a time."`.
2. Return `<html lang="en">` with a `<body>` that contains a `header` and then `{children}`.
3. Inside the `header`, add a `nav` with a `Link` to `/` reading `Sunday Spoon`.
=== hint
`<html lang="en"><body><header><nav><Link href="/">Sunday Spoon</Link></nav></header>{children}</body></html>`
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

// Step 3: export metadata with a title template, and add the html/body structure and header

export default function RootLayout({ children }) {
  return children;
}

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
expr | The home page title is Sunday Spoon | $meta().title === "Sunday Spoon" && $meta().description === "Easy home cooking, one recipe at a time."
expr | Recipe titles use the template | (await $visit("/recipes/chickpea-curry"), $meta().title === "Chickpea Coconut Curry | Sunday Spoon")
expr | The header appears on recipe pages and links home | (await $visit("/recipes/miso-noodles"), await $click("header nav a[href='/']"), $path() === "/" && $$("li").length === 5)
expr | The html element has lang="en" | $html() && $html().lang === "en"
