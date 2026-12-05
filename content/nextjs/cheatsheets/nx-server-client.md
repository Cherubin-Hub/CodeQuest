## Server Components (the default)
```jsx
// app/page.jsx
import { getCrew } from "@/lib/station";

export default async function Home() {
  const crew = await getCrew();
  console.log("Loaded", crew.length);
  return <p>{crew.length} crew on board</p>;
}
```
Run on the server only, may be `async`, read data directly. Logs go to the terminal (`[server]` in CodeQuest).

## Client Components
```jsx
// components/Counter.jsx
"use client";

import { useState } from "react";

export default function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}
```
`"use client"` must be the first line. Needed for state, effects, event handlers and browser APIs.

| Need | Server | Client |
|---|---|---|
| `await` data, secrets, databases | Yes | No |
| `useState`, `useEffect` | No | Yes |
| `onClick`, `onChange` | No | Yes |
| `async` component | Yes | No |
| Ships JavaScript to the browser | No | Yes |

## Server data into a Client Component
```jsx
// app/page.jsx (server)
const lineup = await getLineup();
return <ActPicker names={lineup.map((act) => act.name)} />;
```
Pass only the fields the Client Component uses.

## Server content inside a Client Component
```jsx
<Expander title="East Wing">
  <ExhibitList />
</Expander>
```
The client wrapper receives server-rendered JSX as `children` and decides when to show it.

## Props that can cross the boundary
| Value | Allowed? |
|---|---|
| strings, numbers, booleans, `null` | Yes |
| arrays and plain objects | Yes |
| JSX / `children` | Yes |
| Server Actions | Yes |
| regular functions | No |

## Keep the client part small
```jsx
// app/page.jsx stays a Server Component
<li>
  {bike.name}
  <ReserveButton bikeName={bike.name} />
</li>
```
Move only the interactive leaf into a `"use client"` file.
