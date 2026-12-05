## An actions file
```js
// app/actions.js
"use server";

export async function saveNote(formData) {
  const text = String(formData.get("text") ?? "").trim();
  console.log("Saving", text);
}
```
Every export of a `"use server"` file must be an `async` function.

## Use it in a form
```jsx
import { saveNote } from "./actions";

<form action={saveNote}>
  <input name="text" required />
  <button type="submit">Save</button>
</form>
```

## Reading FormData
| Code | Result |
|---|---|
| `formData.get("text")` | String, or `null` if missing |
| `String(formData.get("x") ?? "").trim()` | Safe trimmed string |
| `Number(formData.get("qty"))` | A number (check it!) |

`required` helps in the browser, but always validate again on the server.

## Refresh the page after a change
```js
"use server";
import { revalidatePath } from "next/cache";
import { addNote } from "@/lib/notes";

export async function createNote(formData) {
  await addNote(String(formData.get("text")));
  revalidatePath("/notes");
}
```
Pass the path of the page that shows the changed data. Call `redirect("/x")` (from `next/navigation`) after it to go somewhere else.

## Inline action
```jsx
export default async function Page() {
  async function remove(formData) {
    "use server";
    console.log("Removing", formData.get("id"));
  }
  return <form action={remove}>...</form>;
}
```
Only in Server Components. Client Components import actions from a `"use server"` file.

## Messages and pending state
```jsx
"use client";
import { useActionState } from "react";
import { submitNote } from "@/app/actions";

const [state, formAction, pending] = useActionState(submitNote, { message: "" });

<form action={formAction}>
  <button disabled={pending}>{pending ? "Saving..." : "Save"}</button>
  <p>{state.message}</p>
</form>
```
With `useActionState`, the action signature becomes `(prevState, formData)` and its return value is the new `state`.

| Value | Meaning |
|---|---|
| `state` | Last returned value (or the initial state) |
| `formAction` | Put on `<form action>` |
| `pending` | `true` while running |
