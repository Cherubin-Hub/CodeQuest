---
title: Reading Form Fields with FormData
kind: theory_practice
---
=== theory
When a form calls a Server Action, the action receives one argument: a **`FormData`** object holding everything the visitor typed. Read a field with `formData.get("name")`, using the input's `name` attribute:

```jsx
// app/page.jsx
<form action={bookTable}>
  <input name="guest" required />
  <input name="seats" type="number" required />
  <button type="submit">Book</button>
</form>
```

```js
// app/actions.js
"use server";

export async function bookTable(formData) {
  const guest = String(formData.get("guest") ?? "").trim();
  const seats = Number(formData.get("seats"));
  if (!guest || seats < 1) {
    console.log("Booking rejected");
    return;
  }
  console.log(`Table for ${seats}, name: ${guest}`);
}
```

Two layers of checking work together:

- **In the browser**, `required` and `type="email"` stop most empty or broken submissions before they're sent.
- **On the server**, always check again. Anyone can send a request without your form, and `"  "` (just spaces) passes `required`. `.trim()` removes spaces at both ends, so an all-space value becomes `""`.

`formData.get` returns a string (or `null` if the field is missing), so convert numbers yourself with `Number()`.
=== task
The Harbour Rowing Club needs a join form. The form in `app/page.jsx` has inputs `name` and `email`.

1. Make both inputs `required`, and give the email input `type="email"`.
2. In `app/actions.js`, make `joinClub` take `formData`, read `name` and `email`, and `.trim()` both.
3. If either is empty after trimming, log `Missing name or email` and stop.
4. Otherwise log `Welcome, NAME! (EMAIL)`, for example `Welcome, Ada! (ada@rowing.test)`.
=== hint
`const name = String(formData.get("name") ?? "").trim();` does the reading and trimming in one line. Use a template literal for the welcome message.
=== starter
==> app/actions.js <==
"use server";

export async function joinClub() {
  // Read name and email from formData, validate, then log
}

==> app/page.jsx <==
import { joinClub } from "./actions";

export default function Home() {
  return (
    <main>
      <h1>Harbour Rowing Club</h1>
      <form action={joinClub}>
        <label>
          Name <input name="name" />
        </label>
        <label>
          Email <input name="email" />
        </label>
        <button type="submit">Join</button>
      </form>
    </main>
  );
}
=== solution
==> app/actions.js <==
"use server";

export async function joinClub(formData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  if (!name || !email) {
    console.log("Missing name or email");
    return;
  }
  console.log(`Welcome, ${name}! (${email})`);
}

==> app/page.jsx <==
import { joinClub } from "./actions";

export default function Home() {
  return (
    <main>
      <h1>Harbour Rowing Club</h1>
      <form action={joinClub}>
        <label>
          Name <input name="name" required />
        </label>
        <label>
          Email <input name="email" type="email" required />
        </label>
        <button type="submit">Join</button>
      </form>
    </main>
  );
}
=== tests
expr | A valid sign-up logs the trimmed welcome | (await $type("input[name=name]", "  Ada  "), await $type("input[name=email]", "ada@rowing.test"), await $submit("form"), $logs().includes("[server] Welcome, Ada! (ada@rowing.test)"))
expr | A name of only spaces is rejected on the server | (await $type("input[name=name]", "   "), await $type("input[name=email]", "sam@rowing.test"), await $submit("form"), $logs().includes("[server] Missing name or email") && !$logs().some((l) => l.includes("Welcome")))
expr | Both inputs are required | $("input[name=name]").required && $("input[name=email]").required
expr | The email input has type="email" | $("input[name=email]").type === "email"
