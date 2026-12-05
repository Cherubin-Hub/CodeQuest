---
title: Scoped Styles with CSS Modules
kind: theory_practice
---
=== theory
Global CSS has a catch: if two components both use a class called `.title`, their styles clash. **CSS Modules** solve this by giving each component its own private stylesheet.

A CSS Module is any file ending in `.module.css`. You import it **with a name**, and every class in it becomes a property on that object:

```css
/* components/TicketCard.module.css */
.ticket {
  border: 2px dashed #6d28d9;
  padding: 12px;
}
.seat {
  font-weight: bold;
}
```

```jsx
// components/TicketCard.jsx
import styles from "./TicketCard.module.css";

export default function TicketCard({ seat }) {
  return (
    <div className={styles.ticket}>
      Seat <span className={styles.seat}>{seat}</span>
    </div>
  );
}
```

When Next.js builds your app, it renames each class to something unique, like `TicketCard_ticket__x7Qa2`, so `.ticket` in this file can never collide with a `.ticket` somewhere else. (The CodeQuest preview keeps the names as you wrote them, which makes them easy to spot.)

Keep the module next to its component and name them alike: `TicketCard.jsx` and `TicketCard.module.css`. Write class names in camelCase, such as `.priceTag`, so `styles.priceTag` reads naturally.
=== task
Style the plant cards at Fernwood with a CSS Module:

1. Create `components/PlantCard.module.css` with a `.card` class (`border: 1px solid #16a34a;` and `padding: 12px;`) and a `.price` class (`color: #15803d;`).
2. In `components/PlantCard.jsx`, import it as `styles` from `"./PlantCard.module.css"`.
3. Give the `<article>` `className={styles.card}` and the price `<span>` `className={styles.price}`.
=== hint
Use the **New file** button to create `components/PlantCard.module.css`, then add `import styles from "./PlantCard.module.css";` at the top of the component.
=== setup
==> lib/plants.js <==
export const plants = [
  { id: 1, name: "Boston Fern", price: 14 },
  { id: 2, name: "Snake Plant", price: 22 },
  { id: 3, name: "Pothos", price: 9 },
];
=== starter
==> components/PlantCard.jsx <==
// Import the CSS Module and use its classes

export default function PlantCard({ plant }) {
  return (
    <article>
      <h2>{plant.name}</h2>
      <span>{plant.price} euros</span>
    </article>
  );
}

==> app/page.jsx <==
import PlantCard from "@/components/PlantCard";
import { plants } from "@/lib/plants";

export default function Home() {
  return (
    <main>
      <h1>Fernwood Plant Shop</h1>
      {plants.map((plant) => (
        <PlantCard key={plant.id} plant={plant} />
      ))}
    </main>
  );
}
=== solution
==> components/PlantCard.module.css <==
.card {
  border: 1px solid #16a34a;
  padding: 12px;
}

.price {
  color: #15803d;
}

==> components/PlantCard.jsx <==
import styles from "./PlantCard.module.css";

export default function PlantCard({ plant }) {
  return (
    <article className={styles.card}>
      <h2>{plant.name}</h2>
      <span className={styles.price}>{plant.price} euros</span>
    </article>
  );
}

==> app/page.jsx <==
import PlantCard from "@/components/PlantCard";
import { plants } from "@/lib/plants";

export default function Home() {
  return (
    <main>
      <h1>Fernwood Plant Shop</h1>
      {plants.map((plant) => (
        <PlantCard key={plant.id} plant={plant} />
      ))}
    </main>
  );
}
=== tests
expr | Every card has the card class | $$("article.card").length === 3
expr | Every price has the price class | $$("article span.price").length === 3
expr | The module's styles are applied | (() => { const s = $("span.price"); return s.ownerDocument.defaultView.getComputedStyle(s).color === "rgb(21, 128, 61)"; })()
code | PlantCard imports styles from the CSS Module | /import\s+styles\s+from\s+["']\.\/PlantCard\.module\.css["']/
code | Classes come from the styles object | /className=\{styles\.card\}[\s\S]*className=\{styles\.price\}/
