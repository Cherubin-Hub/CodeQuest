---
title: Environment Variables
kind: theory_practice
---
=== theory
API keys, passwords and settings that change between your laptop and the live site don't belong in your code. Put them in a `.env.local` file in the project root instead:

```bash
# .env.local
MAPS_TOKEN=abc123
NEXT_PUBLIC_SITE_NAME=Trailfinder
```

Next.js loads these values into `process.env` when it starts. Keep `.env.local` out of Git, so secrets never end up in your repository.

On the server (Server Components, actions, route handlers), every variable is available:

```jsx
// app/page.jsx (a Server Component)
const token = process.env.MAPS_TOKEN;
```

Code in Client Components ends up in the visitor's browser, so Next.js keeps normal variables away from it: there, `process.env.MAPS_TOKEN` is `undefined`. Only names starting with **`NEXT_PUBLIC_`** are copied into the browser code, when the app is built. Anyone can read those, so use the prefix only for harmless values like a site name, never for secrets.
=== task
The weather station's settings live in the read-only `.env.local`.

1. In `app/page.jsx`, show `Weather for {city}` in the `h1`, where `city` is `process.env.STATION_CITY`.
2. Pass the key to the forecast: `await getForecast(process.env.STATION_CITY, process.env.WEATHER_API_KEY)`, and show `forecast.summary` in `<p className="forecast">`.
3. In the Client Component `components/Footer.jsx`, show `Powered by {process.env.NEXT_PUBLIC_APP_NAME}` in the `<footer>`.

Don't type the values themselves into your code.
=== hint
Make `Home` async so it can `await getForecast(...)`. The footer text is `<footer>Powered by {process.env.NEXT_PUBLIC_APP_NAME}</footer>`.
=== setup
==> .env.local <==
STATION_CITY=Lisbon
WEATHER_API_KEY=demo-key-7f3a
NEXT_PUBLIC_APP_NAME=Cloudwatch

==> lib/weather.js <==
export async function getForecast(city, apiKey) {
  if (!apiKey) {
    throw new Error("Missing API key: pass process.env.WEATHER_API_KEY");
  }
  return { city, summary: "Sunny with a light breeze, 24 degrees" };
}
=== starter
==> app/page.jsx <==
import { getForecast } from "@/lib/weather";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <h1>Weather for ...</h1>
      <p className="forecast">No forecast yet</p>
      <Footer />
    </main>
  );
}

==> components/Footer.jsx <==
"use client";

export default function Footer() {
  return <footer>Powered by ...</footer>;
}
=== solution
==> app/page.jsx <==
import { getForecast } from "@/lib/weather";
import Footer from "@/components/Footer";

export default async function Home() {
  const city = process.env.STATION_CITY;
  const forecast = await getForecast(city, process.env.WEATHER_API_KEY);
  return (
    <main>
      <h1>Weather for {city}</h1>
      <p className="forecast">{forecast.summary}</p>
      <Footer />
    </main>
  );
}

==> components/Footer.jsx <==
"use client";

export default function Footer() {
  return <footer>Powered by {process.env.NEXT_PUBLIC_APP_NAME}</footer>;
}
=== tests
expr | The heading says Weather for Lisbon | $text("h1") === "Weather for Lisbon"
expr | The forecast summary is shown | $text(".forecast") === "Sunny with a light breeze, 24 degrees"
expr | The client footer says Powered by Cloudwatch | $isClient("components/Footer.jsx") && $text("footer") === "Powered by Cloudwatch"
code | The API key is read from process.env | /process\.env\.WEATHER_API_KEY/
nocode | No values are typed into the code | /Lisbon|demo-key-7f3a|Cloudwatch/
