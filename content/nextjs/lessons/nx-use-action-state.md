---
title: Feedback with useActionState
kind: theory_practice
---
=== theory
A form should tell people what happened: "Thanks!", "That name is too short", or "Sending...". React's `useActionState` hook connects a Server Action to a Client Component so it can show exactly that.

```jsx
// components/RsvpForm.jsx
"use client";
import { useActionState } from "react";
import { rsvp } from "@/app/actions";

export default function RsvpForm() {
  const [state, formAction, pending] = useActionState(rsvp, { message: "" });
  return (
    <form action={formAction}>
      <input name="guest" />
      <button disabled={pending}>{pending ? "Saving..." : "RSVP"}</button>
      <p>{state.message}</p>
    </form>
  );
}
```

You give it the action and an **initial state**, and get back three things:

| Value | Meaning |
|---|---|
| `state` | Whatever the action returned last time (the initial state at first) |
| `formAction` | A wrapped action to put on the form |
| `pending` | `true` while the action is running |

There's one change to the action: it now receives the **previous state first**, then the form data. Whatever it returns becomes the new `state`:

```js
// app/actions.js
"use server";

export async function rsvp(prevState, formData) {
  const guest = String(formData.get("guest") ?? "").trim();
  if (!guest) return { message: "Please add your name." };
  return { message: `See you there, ${guest}!` };
}
```

Note the import: `useActionState` comes from `react`, not from `next`.
=== task
Copper Kettle Roasters is hosting a coffee tasting.

1. In `app/actions.js`, change `rsvp` to take `(prevState, formData)`. Read and trim the `name` field. If it's shorter than 2 characters, return `{ message: "Please tell us your name." }`. Otherwise return `{ message: "See you at the tasting, NAME!" }` with the trimmed name.
2. In `components/TastingForm.jsx` (a Client Component), call `useActionState(rsvp, { message: "" })`, put `formAction` on the form, and show `state.message` inside the `<p role="status">`.
3. The button is disabled while `pending`, and its text is `Sending...` while pending and `Count me in` otherwise.
=== hint
`const [state, formAction, pending] = useActionState(rsvp, { message: "" });` then `<form action={formAction}>` and `<p role="status">{state.message}</p>`.
=== starter
==> app/actions.js <==
"use server";

export async function rsvp(formData) {
  console.log("RSVP received");
}

==> components/TastingForm.jsx <==
"use client";
import { rsvp } from "@/app/actions";

export default function TastingForm() {
  return (
    <form action={rsvp}>
      <input name="name" placeholder="Your name" />
      <button type="submit">Count me in</button>
      <p role="status"></p>
    </form>
  );
}

==> app/page.jsx <==
import TastingForm from "@/components/TastingForm";

export default function Home() {
  return (
    <main>
      <h1>Copper Kettle Roasters Tasting Night</h1>
      <p>Five single-origin coffees, one evening.</p>
      <TastingForm />
    </main>
  );
}
=== solution
==> app/actions.js <==
"use server";

export async function rsvp(prevState, formData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) {
    return { message: "Please tell us your name." };
  }
  return { message: `See you at the tasting, ${name}!` };
}

==> components/TastingForm.jsx <==
"use client";
import { useActionState } from "react";
import { rsvp } from "@/app/actions";

export default function TastingForm() {
  const [state, formAction, pending] = useActionState(rsvp, { message: "" });
  return (
    <form action={formAction}>
      <input name="name" placeholder="Your name" />
      <button type="submit" disabled={pending}>
        {pending ? "Sending..." : "Count me in"}
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}

==> app/page.jsx <==
import TastingForm from "@/components/TastingForm";

export default function Home() {
  return (
    <main>
      <h1>Copper Kettle Roasters Tasting Night</h1>
      <p>Five single-origin coffees, one evening.</p>
      <TastingForm />
    </main>
  );
}
=== tests
expr | A valid name shows the thank-you message | (await $type("input[name=name]", "  Noor "), await $submit("form"), $text("[role=status]") === "See you at the tasting, Noor!")
expr | A too-short name shows an error | (await $type("input[name=name]", "J"), await $submit("form"), $text("[role=status]") === "Please tell us your name.")
expr | The button says Count me in and is enabled when idle | (await $type("input[name=name]", "Kai"), await $submit("form"), $text("button") === "Count me in" && !$("button").disabled)
expr | The message starts empty | $text("[role=status]") === "" && $isClient("components/TastingForm.jsx")
code | useActionState comes from react | /import\s*\{[^}]*useActionState[^}]*\}\s*from\s*["']react["']/
