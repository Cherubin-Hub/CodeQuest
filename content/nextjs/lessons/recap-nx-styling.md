---
title: Recap: Styling
kind: mastery
---
=== theory
Here's your styling toolbox:

- **Global CSS**: `app/globals.css`, imported once in the root layout with `import "./globals.css";`. For site-wide basics.
- **CSS Modules**: `Name.module.css`, imported as `styles`, used as `className={styles.box}`. Class names are made unique per file.
- **next/font**: `const font = Inter({ subsets: ["latin"] });` at the top level, then `className={font.className}`.
- **next/image**: `<Image src="/..." alt="..." width={...} height={...} />` with files from `public/`.
=== task
Style the SkyCast weather app using all four tools:

1. `app/globals.css`: add a `body` rule with `background-color: #e0f2fe;`. Import it in `app/layout.jsx`.
2. In `app/layout.jsx`, load `Nunito` from `next/font/google` with `subsets: ["latin"]` and put its `className` on `<body>`.
3. Create `components/ForecastCard.module.css` with a `.card` class (`border: 1px solid #0284c7;`) and a `.temp` class (`font-size: 2rem;`). In `components/ForecastCard.jsx`, import it as `styles`, give the `<article>` `styles.card` and the temperature `<p>` `styles.temp`.
4. In `ForecastCard.jsx`, add an `Image` from `next/image` as the first thing inside the `<article>`: `src` is `/icons/` + the day's `icon` + `.png`, `alt` is the day's `summary`, `width={64}` and `height={64}`.
=== hint
The icon for a sunny day is `/icons/sun.png`. Use ``src={`/icons/${day.icon}.png`}`` and `alt={day.summary}`.
=== setup
==> lib/forecast.js <==
export const forecast = [
  { day: "Monday", icon: "sun", summary: "Sunny and warm", temp: 24 },
  { day: "Tuesday", icon: "cloud", summary: "Cloudy with light wind", temp: 19 },
  { day: "Wednesday", icon: "rain", summary: "Showers all afternoon", temp: 15 },
];
=== starter
==> app/globals.css <==
/* Add the body rule */

==> app/layout.jsx <==
export const metadata = { title: "SkyCast" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

==> components/ForecastCard.jsx <==
export default function ForecastCard({ day }) {
  return (
    <article>
      <h2>{day.day}</h2>
      <p>{day.temp}°C</p>
    </article>
  );
}

==> app/page.jsx <==
import ForecastCard from "@/components/ForecastCard";
import { forecast } from "@/lib/forecast";

export default function Home() {
  return (
    <main>
      <h1>SkyCast</h1>
      {forecast.map((day) => (
        <ForecastCard key={day.day} day={day} />
      ))}
    </main>
  );
}
=== solution
==> app/globals.css <==
body {
  background-color: #e0f2fe;
}

==> app/layout.jsx <==
import "./globals.css";
import { Nunito } from "next/font/google";

const nunito = Nunito({ subsets: ["latin"] });

export const metadata = { title: "SkyCast" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={nunito.className}>{children}</body>
    </html>
  );
}

==> components/ForecastCard.module.css <==
.card {
  border: 1px solid #0284c7;
}

.temp {
  font-size: 2rem;
}

==> components/ForecastCard.jsx <==
import Image from "next/image";
import styles from "./ForecastCard.module.css";

export default function ForecastCard({ day }) {
  return (
    <article className={styles.card}>
      <Image src={`/icons/${day.icon}.png`} alt={day.summary} width={64} height={64} />
      <h2>{day.day}</h2>
      <p className={styles.temp}>{day.temp}°C</p>
    </article>
  );
}

==> app/page.jsx <==
import ForecastCard from "@/components/ForecastCard";
import { forecast } from "@/lib/forecast";

export default function Home() {
  return (
    <main>
      <h1>SkyCast</h1>
      {forecast.map((day) => (
        <ForecastCard key={day.day} day={day} />
      ))}
    </main>
  );
}
=== tests
expr | Cards use the CSS Module classes | $$("article.card").length === 3 && $$("article p.temp").length === 3
expr | Each card starts with a 64px weather icon | $$("article > img:first-child").length === 3 && $("article img").alt === "Sunny and warm" && $("article img").getAttribute("src").includes("sun.png") && $("article img").getAttribute("width") === "64"
expr | The body has a font class | $html().querySelector('[data-cq="body"]').className !== ""
code | The layout imports globals.css and Nunito | /^(?=[\s\S]*import\s+["']\.\/globals\.css["'])(?=[\s\S]*import\s*\{\s*Nunito\s*\}\s*from\s*["']next\/font\/google["'])/
code | globals.css sets the body background | /body\s*\{[^}]*background-color:\s*#e0f2fe/i
