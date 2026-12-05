---
title: Pictures with next/image
kind: theory_practice
---
=== theory
Images are often the heaviest part of a page. The `Image` component from `next/image` is a smarter `<img>`: it serves resized, modern-format versions, **lazy-loads** pictures until they scroll into view, and reserves their space so the page doesn't jump.

Files you want to serve as they are, like pictures, go in the **`public/` folder** at the project root. A file at `public/images/telescope.jpg` is available at the URL `/images/telescope.jpg`:

```jsx
// app/page.jsx
import Image from "next/image";

export default function Home() {
  return (
    <Image
      src="/images/telescope.jpg"
      alt="A brass telescope pointing at the night sky"
      width={400}
      height={300}
    />
  );
}
```

Three props matter most:

| Prop | Why |
|---|---|
| `src` | The path from `public/` (starting with `/`) or an allowed remote URL |
| `alt` | Describes the picture for screen readers and when it can't load. Required |
| `width` and `height` | The size in pixels, so space is reserved. Required for string `src` (or use `fill`) |

For the main picture at the top of a page, add `preload` so it loads right away. (The `priority` prop from older versions is deprecated in Next.js 16.) The CodeQuest preview has no real image files, so you'll see the alt text instead of a picture.
=== task
The Dice & Dine board game café wants box covers on its game cards. In `components/GameCard.jsx`:

1. Import `Image` from `next/image`.
2. Above the game name, render an `<Image>` with `src` set to `/games/` + the game's `slug` + `.jpg` (for example `/games/mosaic-gardens.jpg`), `alt` set to the game's name followed by ` box cover` (for example `Mosaic Gardens box cover`), `width={200}` and `height={200}`.
=== hint
``<Image src={`/games/${game.slug}.jpg`} alt={`${game.name} box cover`} width={200} height={200} />``
=== setup
==> lib/games.js <==
export const games = [
  { slug: "mosaic-gardens", name: "Mosaic Gardens", players: "2-4" },
  { slug: "rocket-relay", name: "Rocket Relay", players: "3-6" },
  { slug: "owl-detectives", name: "Owl Detectives", players: "2-5" },
];
=== starter
==> components/GameCard.jsx <==
// Add the box cover with next/image

export default function GameCard({ game }) {
  return (
    <article>
      <h2>{game.name}</h2>
      <p>Players: {game.players}</p>
    </article>
  );
}

==> app/page.jsx <==
import GameCard from "@/components/GameCard";
import { games } from "@/lib/games";

export default function Home() {
  return (
    <main>
      <h1>Dice & Dine</h1>
      {games.map((game) => (
        <GameCard key={game.slug} game={game} />
      ))}
    </main>
  );
}
=== solution
==> components/GameCard.jsx <==
import Image from "next/image";

export default function GameCard({ game }) {
  return (
    <article>
      <Image src={`/games/${game.slug}.jpg`} alt={`${game.name} box cover`} width={200} height={200} />
      <h2>{game.name}</h2>
      <p>Players: {game.players}</p>
    </article>
  );
}

==> app/page.jsx <==
import GameCard from "@/components/GameCard";
import { games } from "@/lib/games";

export default function Home() {
  return (
    <main>
      <h1>Dice & Dine</h1>
      {games.map((game) => (
        <GameCard key={game.slug} game={game} />
      ))}
    </main>
  );
}
=== tests
expr | Each card shows an image above the name | $$("article > img + h2").length === 3
expr | The images have the right alt text | $$("article img").map((img) => img.alt).join("|") === "Mosaic Gardens box cover|Rocket Relay box cover|Owl Detectives box cover"
expr | The images point to the game's cover file | $("article img").getAttribute("src").includes("mosaic-gardens.jpg")
expr | The images are 200 by 200 | $$("article img").every((img) => img.getAttribute("width") === "200" && img.getAttribute("height") === "200")
code | Image is imported from next/image | /import\s+Image\s+from\s+["']next\/image["']/
