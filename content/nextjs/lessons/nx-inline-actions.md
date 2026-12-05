---
title: Inline Server Actions
kind: theory_practice
---
=== theory
A separate `actions.js` file is great when several pages share an action. But if an action belongs to just one page, you can write it **right inside the Server Component**. Put `"use server"` as the first line of the function body:

```jsx
// app/page.jsx
import { revalidatePath } from "next/cache";
import { getVotes, addVote } from "@/lib/votes";

export default async function PollPage() {
  const votes = await getVotes();

  async function vote(formData) {
    "use server";
    await addVote(String(formData.get("flavour")));
    revalidatePath("/");
  }

  return (
    <form action={vote}>
      <p>Votes so far: {votes.length}</p>
      <button name="flavour" value="mint">Mint</button>
    </form>
  );
}
```

Even though `vote` sits in the page's code, it still runs **only on the server**, exactly like an action from a `"use server"` file.

Two rules:

- Inline actions only work in **Server Components**. A `"use client"` file can't define them; it has to import them from a `"use server"` file.
- The function must be `async`.

Bonus: a button's `name` and `value` are sent in the `FormData` too, as in the example above.
=== task
Sunny Paws Shelter keeps a list of volunteer dog walkers. In `app/page.jsx`:

1. Inside the `Home` component, define an inline async Server Action called `signUpWalker(formData)` with `"use server"` as its first line.
2. It reads the `walker` field and trims it. If the result is empty, return.
3. Otherwise call `await addWalker(name)` and `revalidatePath("/")`.
4. Pass `signUpWalker` to the form's `action` prop.

Don't create a separate actions file.
=== hint
Write `async function signUpWalker(formData) { "use server"; ... }` above the `return`, and import `revalidatePath` from `next/cache`.
=== setup
==> lib/walkers.js <==
const walkers = ["Priya", "Tom"];

export async function getWalkers() {
  return walkers;
}

export async function addWalker(name) {
  walkers.push(name);
}
=== starter
import { getWalkers, addWalker } from "@/lib/walkers";

export default async function Home() {
  const walkers = await getWalkers();

  // Define the inline signUpWalker action here

  return (
    <main>
      <h1>Sunny Paws Dog Walkers</h1>
      <ul>
        {walkers.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <form>
        <input name="walker" placeholder="Your name" />
        <button type="submit">I can walk dogs</button>
      </form>
    </main>
  );
}
=== solution
import { revalidatePath } from "next/cache";
import { getWalkers, addWalker } from "@/lib/walkers";

export default async function Home() {
  const walkers = await getWalkers();

  async function signUpWalker(formData) {
    "use server";
    const name = String(formData.get("walker") ?? "").trim();
    if (!name) return;
    await addWalker(name);
    revalidatePath("/");
  }

  return (
    <main>
      <h1>Sunny Paws Dog Walkers</h1>
      <ul>
        {walkers.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <form action={signUpWalker}>
        <input name="walker" placeholder="Your name" />
        <button type="submit">I can walk dogs</button>
      </form>
    </main>
  );
}
=== tests
expr | Signing up adds the name to the list | (await $type("input[name=walker]", "Mina"), await $submit("form"), $$("li").length === 3 && $text("li:last-child") === "Mina")
expr | Names are trimmed and empty names ignored | (await $type("input[name=walker]", "  Jo  "), await $submit("form"), await $type("input[name=walker]", "  "), await $submit("form"), $$("li").length === 3 && $text("li:last-child") === "Jo")
code | signUpWalker is an inline action with "use server" | /async\s+function\s+signUpWalker\s*\(\s*formData\s*\)\s*\{\s*["']use server["']/
code | The form uses signUpWalker | /<form\s+action=\{signUpWalker\}/
nocode | No separate actions file | /==> app\/actions\.js <==/
