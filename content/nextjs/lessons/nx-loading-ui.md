---
title: Loading UI with loading.jsx
kind: theory_practice
---
=== theory
Some data takes a moment. While an async page is still waiting, what does the visitor see? Without help, the old page just sits there and the click feels broken.

Add a `loading.jsx` file next to a `page.jsx`, and Next.js shows it **instantly** while that page is being prepared, then swaps in the real page when it's ready:

```text
app/
  page.jsx
  tides/
    loading.jsx   <- shown while tides/page.jsx loads
    page.jsx
```

```jsx
// app/tides/loading.jsx
export default function Loading() {
  return <p>Reading the tide tables...</p>;
}
```

Behind the scenes, Next.js wraps the page in a React `<Suspense>` boundary and uses your component as its fallback. Layouts above it stay on screen, so headers and navigation don't flicker. A `loading.jsx` covers its folder's page and everything nested below it.

A loading component is a normal Server Component with no props. Skeletons, spinners or a short friendly message all work; the point is to show something meaningful right away.
=== task
The forecast page waits about 200 ms for its data. Create `app/forecast/loading.jsx` that default-exports a component rendering exactly:

```jsx
<p className="loading">Checking the skies...</p>
```

Don't change the pages.
=== hint
Use the **New file** button, name it `app/forecast/loading.jsx`, and export a component that returns that paragraph.
=== setup
==> lib/weather.js <==
const days = [
  { day: "Mon", sky: "Sunny", high: 24 },
  { day: "Tue", sky: "Cloudy", high: 19 },
  { day: "Wed", sky: "Rain", high: 16 },
  { day: "Thu", sky: "Windy", high: 18 },
  { day: "Fri", sky: "Sunny", high: 23 },
];

export async function getForecast() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return days;
}
=== starter
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Breezy Weather</h1>
      <Link href="/forecast">See the 5-day forecast</Link>
    </main>
  );
}

==> app/forecast/page.jsx <==
import { getForecast } from "@/lib/weather";

export default async function ForecastPage() {
  const days = await getForecast();

  return (
    <main>
      <h1>5-day forecast</h1>
      <ul>
        {days.map((d) => (
          <li key={d.day}>
            {d.day}: {d.sky}, {d.high}°C
          </li>
        ))}
      </ul>
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Breezy Weather</h1>
      <Link href="/forecast">See the 5-day forecast</Link>
    </main>
  );
}

==> app/forecast/page.jsx <==
import { getForecast } from "@/lib/weather";

export default async function ForecastPage() {
  const days = await getForecast();

  return (
    <main>
      <h1>5-day forecast</h1>
      <ul>
        {days.map((d) => (
          <li key={d.day}>
            {d.day}: {d.sky}, {d.high}°C
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/forecast/loading.jsx <==
export default function Loading() {
  return <p className="loading">Checking the skies...</p>;
}
=== tests
expr | The loading message shows while the forecast loads | ($click("a[href='/forecast']"), await $wait(120), $text(".loading") === "Checking the skies...")
expr | The forecast replaces the loading message when ready | (await $click("a[href='/forecast']"), $$(".loading").length === 0 && $$("li").length === 5 && $text("h1") === "5-day forecast")
expr | Visiting the forecast directly also works | (await $visit("/forecast"), $text("li") === "Mon: Sunny, 24°C")
expr | loading.jsx default-exports a component | typeof $exports("app/forecast/loading.jsx").default === "function"
