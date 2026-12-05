---
title: Loading Data in Parallel
kind: theory_practice
---
=== theory
When a page needs two independent pieces of data, the obvious code waits for them **one after the other**:

```jsx
const station = await getStation();   // 300 ms...
const readings = await getReadings(); // ...then another 300 ms
```

That's a **waterfall**: the second request can't start until the first one finishes, so the page takes the sum of both times. If neither call needs the other's result, start them together and wait for both with `Promise.all`:

```jsx
// app/page.jsx
export default async function Home() {
  const [station, readings] = await Promise.all([getStation(), getReadings()]);
  return <h1>{station.name}: {readings.length} readings</h1>;
}
```

Both functions are called right away, and `Promise.all` resolves when the slower one is done, so the page takes about as long as the slowest call instead of the total. The results come back in the same order as the array, which makes destructuring easy.

One catch: if any promise rejects, `Promise.all` rejects too, and the nearest `error.jsx` takes over. Use waterfalls only when one call really needs data from another.
=== task
The sports club page loads its club info and fixtures one after the other. In `app/page.jsx`, replace the two separate `await` lines with a single `Promise.all` so `getClub()` and `getFixtures()` run at the same time:

```jsx
const [club, fixtures] = await Promise.all([getClub(), getFixtures()]);
```

Keep the rendered output the same.
=== hint
Delete both `await` lines and use the line from the task instead. Watch the Console: both "start" lines should appear before either "done" line.
=== setup
==> lib/club.js <==
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getClub() {
  console.log("club: start");
  await wait(120);
  console.log("club: done");
  return { name: "Riverside Rowing Club", founded: 1921 };
}

export async function getFixtures() {
  console.log("fixtures: start");
  await wait(120);
  console.log("fixtures: done");
  return [
    { id: 1, opponent: "Harbour Oars", date: "12 Apr" },
    { id: 2, opponent: "Millpond RC", date: "26 Apr" },
    { id: 3, opponent: "Kingsbridge Crew", date: "10 May" },
  ];
}
=== starter
import { getClub, getFixtures } from "@/lib/club";

export default async function Home() {
  const club = await getClub();
  const fixtures = await getFixtures();

  return (
    <main>
      <h1>{club.name}</h1>
      <p>Founded in {club.founded}</p>
      <h2>Upcoming races</h2>
      <ul>
        {fixtures.map((race) => (
          <li key={race.id}>
            {race.date}: vs {race.opponent}
          </li>
        ))}
      </ul>
    </main>
  );
}
=== solution
import { getClub, getFixtures } from "@/lib/club";

export default async function Home() {
  const [club, fixtures] = await Promise.all([getClub(), getFixtures()]);

  return (
    <main>
      <h1>{club.name}</h1>
      <p>Founded in {club.founded}</p>
      <h2>Upcoming races</h2>
      <ul>
        {fixtures.map((race) => (
          <li key={race.id}>
            {race.date}: vs {race.opponent}
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | Both requests start before either finishes | $logs().indexOf("[server] fixtures: start") !== -1 && $logs().indexOf("[server] fixtures: start") < $logs().indexOf("[server] club: done")
code | The page uses Promise.all | /Promise\.all\(\s*\[\s*getClub\(\)\s*,\s*getFixtures\(\)\s*\]\s*\)/
expr | The club name and founding year still show | $text("h1") === "Riverside Rowing Club" && $text("p") === "Founded in 1921"
expr | All 3 fixtures are listed | $$("li").length === 3 && $text("li") === "12 Apr: vs Harbour Oars"
