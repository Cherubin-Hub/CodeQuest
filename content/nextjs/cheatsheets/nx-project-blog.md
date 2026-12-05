## Project files
```text
app/
  layout.jsx              header + title template
  page.jsx                recipe list + ?tag= filter
  recipes/
    [slug]/
      page.jsx            one recipe + generateMetadata
      not-found.jsx       unknown recipes
lib/
  recipes.js              getRecipes(tag), getRecipe(slug)
```

## Recipe list with Links
```jsx
const recipes = await getRecipes(tag);

<ul>
  {recipes.map((recipe) => (
    <li key={recipe.slug}>
      <Link href={"/recipes/" + recipe.slug}>{recipe.title}</Link>
    </li>
  ))}
</ul>
```

## Dynamic page + metadata
```jsx
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  return { title: recipe ? recipe.title : "Recipe not found" };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) notFound();
  return <h1>{recipe.title}</h1>;
}
```

## Title template
```jsx
// app/layout.jsx
export const metadata = {
  title: { default: "Sunday Spoon", template: "%s | Sunday Spoon" },
};
```
```text
home page (no title)         -> Sunday Spoon
title: "Green Shakshuka"     -> Green Shakshuka | Sunday Spoon
```

## Tag filter
```jsx
export default async function Home({ searchParams }) {
  const { tag } = await searchParams;
  const recipes = await getRecipes(tag);
  // ...
}
```
```jsx
<Link href="/?tag=dinner">Dinner</Link>
```
