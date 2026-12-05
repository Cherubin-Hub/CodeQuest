## map: array → elements
```jsx
<ul>
  {songs.map((song) => (
    <li key={song}>{song}</li>
  ))}
</ul>
```
`map` returns a new array of elements; React draws them in order.

## Keys
```jsx
{ships.map((ship) => (
  <li key={ship.id}>{ship.name}</li>
))}
```
- Unique among siblings, stable over time: prefer an `id` from the data
- Avoid `key={index}` if items can be added, removed or reordered
- `key` is not passed to your component as a prop
- Missing keys show a warning in the Console tab

## Objects → components
```jsx
{recipes.map((recipe) => (
  <RecipeCard
    key={recipe.id}
    name={recipe.name}
    minutes={recipe.minutes}
  />
))}
```
The `key` goes on the tag inside `map`.

## filter, then map
```jsx
const available = shoes.filter((shoe) => shoe.inStock);

if (available.length === 0) {
  return <p>Sold out!</p>;
}

return (
  <ul>
    {available.map((shoe) => (
      <li key={shoe.id}>{shoe.name}</li>
    ))}
  </ul>
);
```

## Counting
| Want | Write |
| --- | --- |
| Total items | `items.length` |
| Matching items | `items.filter(fn).length` |

## Common mistakes
- Arrow function with `{ }` but no `return` → nothing renders. Use `( )` or add `return`
- Forgetting `key`
- Mapping the original array instead of the filtered one
