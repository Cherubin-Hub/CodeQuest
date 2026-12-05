---
title: Final: Mountain Hut Guestbook
kind: mastery
xp: 40
gems: 10
---
=== theory
High on the Eagle Pass trail sits a cozy mountain hut, and hikers love leaving a note. Your job: build its online guestbook.

Visitors fill in a form, a Server Action validates the input, friendly error messages appear without a page reload, and new entries show up in the list right away. You'll combine Server Components, a Client Component form with `useActionState`, a `"use server"` actions file and `revalidatePath`. The entries are stored by the read-only `lib/guestbook.js`.
=== task
1. `app/actions.js` (`"use server"`): `signGuestbook(prevState, formData)` reads `name` and `message` (both trimmed).
   - No name: return `{ error: "Please enter your name." }`.
   - Message shorter than 5 characters: return `{ error: "Messages need at least 5 characters." }`.
   - Otherwise call `await addEntry(name, message)`, `revalidatePath("/")` and return `{ error: null }`.
2. `components/GuestbookForm.jsx` (Client Component): use `useActionState(signGuestbook, { error: null })`. Render a form with inputs `name` and `message` and a button `Sign`. Show `<p className="error">{state.error}</p>` when there is an error.
3. `app/page.jsx`: load `getEntries()`, show the `h1` `Guestbook ({count} entries)`, a `<ul className="entries">` with one `<li>` per entry as `<strong>{name}</strong>: {message}`, and the `<GuestbookForm />`.
=== hint
`useActionState` comes from `react`: `const [state, formAction] = useActionState(signGuestbook, { error: null });` then `<form action={formAction}>`.
=== setup
==> lib/guestbook.js <==
const entries = [
  { id: 1, name: "Marta", message: "Best hot chocolate after a long climb!" },
  { id: 2, name: "Jonas", message: "Saw two ibex on the ridge this morning." },
];

export async function getEntries() {
  return entries;
}

export async function addEntry(name, message) {
  entries.push({ id: entries.length + 1, name, message });
}
=== starter
==> app/page.jsx <==
import { getEntries } from "@/lib/guestbook";

export default async function Home() {
  return (
    <main>
      <h1>Guestbook</h1>
    </main>
  );
}

==> app/actions.js <==
"use server";

==> components/GuestbookForm.jsx <==
"use client";

export default function GuestbookForm() {
  return <form></form>;
}
=== solution
==> app/page.jsx <==
import { getEntries } from "@/lib/guestbook";
import GuestbookForm from "@/components/GuestbookForm";

export default async function Home() {
  const entries = await getEntries();
  return (
    <main>
      <h1>Guestbook ({entries.length} entries)</h1>
      <ul className="entries">
        {entries.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.name}</strong>: {entry.message}
          </li>
        ))}
      </ul>
      <GuestbookForm />
    </main>
  );
}

==> app/actions.js <==
"use server";
import { revalidatePath } from "next/cache";
import { addEntry } from "@/lib/guestbook";

export async function signGuestbook(prevState, formData) {
  const name = (formData.get("name") || "").trim();
  const message = (formData.get("message") || "").trim();
  if (!name) {
    return { error: "Please enter your name." };
  }
  if (message.length < 5) {
    return { error: "Messages need at least 5 characters." };
  }
  await addEntry(name, message);
  revalidatePath("/");
  return { error: null };
}

==> components/GuestbookForm.jsx <==
"use client";
import { useActionState } from "react";
import { signGuestbook } from "@/app/actions";

export default function GuestbookForm() {
  const [state, formAction] = useActionState(signGuestbook, { error: null });
  return (
    <form action={formAction}>
      <input name="name" placeholder="Your name" />
      <input name="message" placeholder="Your message" />
      <button>Sign</button>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  );
}
=== tests
expr | The page shows 2 entries and the count in the heading | $text("h1") === "Guestbook (2 entries)" && $$("ul.entries li").length === 2 && $text("ul.entries li") === "Marta: Best hot chocolate after a long climb!"
expr | Signing adds a 3rd entry right away | (await $type("input[name=name]", "Ana"), await $type("input[name=message]", "Lovely sunrise!"), await $submit("form"), $$("ul.entries li").length === 3 && $text("ul.entries li:last-child") === "Ana: Lovely sunrise!" && $text("h1") === "Guestbook (3 entries)")
expr | A missing name shows Please enter your name. | (await $type("input[name=message]", "Great views up here"), await $submit("form"), $text(".error") === "Please enter your name." && $$("ul.entries li").length === 2)
expr | A short message shows Messages need at least 5 characters. | (await $type("input[name=name]", "Leo"), await $type("input[name=message]", "Hi"), await $submit("form"), $text(".error") === "Messages need at least 5 characters." && $$("ul.entries li").length === 2)
expr | GuestbookForm is a Client Component | $isClient("components/GuestbookForm.jsx")
