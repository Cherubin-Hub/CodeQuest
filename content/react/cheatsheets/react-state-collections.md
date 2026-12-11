## Golden rule
Never change state in place. Build a **new** object or array and pass it to the setter.
```jsx
hero.hp -= 10;        // ✗ mutates, React won't redraw
setHero(hero);

setHero({ ...hero, hp: hero.hp - 10 });   // ✓ new object
```

## Objects
```jsx
setHero({ ...hero, gold: hero.gold + 5 });   // copy, then override one field
```

## Arrays
```jsx
setSongs([...songs, "Starlight"]);           // add to end
setSongs(["Starlight", ...songs]);           // add to start
setPlants(plants.filter((p) => p.id !== id)); // remove
setPlayers(players.map((p) =>               // update one
  p.id === id ? { ...p, score: p.score + 10 } : p
));
```

## Avoid vs use
| Avoid (mutates) | Use instead |
| --- | --- |
| `push`, `unshift` | `[...arr, x]`, `[x, ...arr]` |
| `splice` | `filter` |
| `arr[i].x = y`, `obj.x += 1` | `map` + `{ ...item, x: y }` |

## Find before you change
```jsx
const existing = items.find((item) => item.name === name);
if (existing) {
  // update it with map
} else {
  // add a new one with spread
}
```

## Nested updates and local ids
Copy every changed object layer, not only the outer object. Stable keys belong to records, not array positions. A timestamp can collide; choose an unused local id or a data-layer id appropriate to the record lifetime.
