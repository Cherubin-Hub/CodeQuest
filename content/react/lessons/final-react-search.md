---
title: Final: Recipe Search
kind: mastery
xp: 40
gems: 10
---
=== theory
A busy cook has too many recipes to scroll through. Give them a search box that filters the list **as they type**.

The trick: store only the search text in state. The matching recipes and the count are derived from it on every render with `filter`. To match regardless of capitals, compare lowercase versions: `"Apple Pie".toLowerCase().includes("pie")`.
=== task
Build the recipe finder in `App` using the `recipes` array:

1. A controlled `<input id="search" />` holding the search text (starts empty).
2. A `<ul>` with one `<li>` per recipe whose name contains the search text, **ignoring upper/lower case**. With an empty search, all recipes show. Use the recipe name as the `key`.
3. A `<p className="count">` with `Showing <shown> of <total> recipes`, e.g. `Showing 2 of 8 recipes`.
4. When nothing matches, show no `<li>` and instead `<p className="empty">No recipes match "<search>".</p>` (with the double quotes), e.g. `No recipes match "zzz".`
5. A `<button id="clear">` with text `Clear` that empties the search.
=== hint
`const shown = recipes.filter((r) => r.toLowerCase().includes(query.toLowerCase()));`
=== starter
import { useState } from "react";

const recipes = [
  "Pancakes",
  "Tomato Soup",
  "Veggie Tacos",
  "Banana Bread",
  "Pad Thai",
  "Mushroom Risotto",
  "Apple Pie",
  "Tomato Pasta",
];

function App() {
  // ...
  return (
    <div>
      <h2>Recipe Finder</h2>
    </div>
  );
}
=== solution
import { useState } from "react";

const recipes = [
  "Pancakes",
  "Tomato Soup",
  "Veggie Tacos",
  "Banana Bread",
  "Pad Thai",
  "Mushroom Risotto",
  "Apple Pie",
  "Tomato Pasta",
];

function App() {
  const [query, setQuery] = useState("");

  const shown = recipes.filter((r) => r.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <h2>Recipe Finder</h2>
      <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <button id="clear" onClick={() => setQuery("")}>Clear</button>
      <p className="count">
        Showing {shown.length} of {recipes.length} recipes
      </p>
      {shown.length === 0 ? (
        <p className="empty">No recipes match "{query}".</p>
      ) : (
        <ul>
          {shown.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
=== tests
expr | Shows every recipe at first | $$("li").length === 8 && text(".count") === "Showing 8 of 8 recipes"
expr | Filters as you type | (await type("#search", "tomato"), $$("li").map((li) => li.textContent).join(",") === "Tomato Soup,Tomato Pasta" && text(".count") === "Showing 2 of 8 recipes")
expr | Ignores capital letters | (await type("#search", "PIE"), $$("li").length === 1 && text("li") === "Apple Pie" && $(".empty") === null)
expr | Shows a message when nothing matches | (await type("#search", "zzz"), $$("li").length === 0 && text(".empty") === "No recipes match \"zzz\"." && text(".count") === "Showing 0 of 8 recipes")
expr | Clear resets the search | (await type("#search", "ban"), await click("#clear"), $$("li").length === 8 && $("#search").value === "")
