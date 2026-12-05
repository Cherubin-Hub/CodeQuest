---
title: Your First Server Action
kind: theory_practice
---
=== theory
So far your pages only **show** things. To let visitors **send** something, like signing up or posting a review, you need code that runs on the server when a form is submitted. In Next.js that's a **Server Action**.

Put actions in a file that starts with `"use server"`. Every export in that file must be an `async` function:

```js
// app/actions.js
"use server";

export async function ringBell() {
  console.log("Someone rang the shop bell");
}
```

Then pass the action to a form's `action` prop:

```jsx
// app/page.jsx
import { ringBell } from "./actions";

export default function Home() {
  return (
    <form action={ringBell}>
      <button type="submit">Ring the bell</button>
    </form>
  );
}
```

When the button is pressed, Next.js sends a request to the server and runs `ringBell` there. You don't write any `fetch` code or API route yourself. The `console.log` happens on the server, so in CodeQuest it shows up in the Console with a `[server]` prefix (in a real project it appears in the terminal, not the browser).

`"use server"` marks code that can be **called from the browser**, so treat it like a public endpoint.
=== task
Orbit Station 7 is recruiting crew. Wire up the sign-up button:

1. Turn `app/actions.js` into a Server Actions file with `"use server"` at the top.
2. In it, export an async function `signUp` that logs exactly `New crew member signed up`.
3. In `app/page.jsx`, import `signUp` from `./actions` and pass it to the form's `action` prop.
=== hint
`app/actions.js` needs `"use server";` on its first line, then `export async function signUp() { console.log("New crew member signed up"); }`.
=== starter
==> app/actions.js <==
// Add "use server" and export the signUp action

==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Join Orbit Station 7</h1>
      <p>Zero gravity, great views, freeze-dried pizza on Fridays.</p>
      <form>
        <button type="submit">Sign me up</button>
      </form>
    </main>
  );
}
=== solution
==> app/actions.js <==
"use server";

export async function signUp() {
  console.log("New crew member signed up");
}

==> app/page.jsx <==
import { signUp } from "./actions";

export default function Home() {
  return (
    <main>
      <h1>Join Orbit Station 7</h1>
      <p>Zero gravity, great views, freeze-dried pizza on Fridays.</p>
      <form action={signUp}>
        <button type="submit">Sign me up</button>
      </form>
    </main>
  );
}
=== tests
expr | Submitting the form logs on the server | (await $submit("form"), $logs().includes("[server] New crew member signed up"))
expr | actions.js exports a signUp function | typeof $exports("app/actions.js").signUp === "function"
code | actions.js starts with "use server" | /==> app\/actions\.js <==\s*["']use server["']/
code | The form uses the signUp action | /<form\s+action=\{signUp\}/
