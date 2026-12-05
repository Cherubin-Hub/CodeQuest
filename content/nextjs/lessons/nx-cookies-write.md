---
title: Setting Cookies in a Server Action
kind: theory_practice
---
=== theory
Reading cookies works anywhere on the server, but **setting** or **deleting** one is only allowed in a Server Action (or a route handler). The reason: a cookie change travels back to the browser in the response headers, and a page that's already rendering can't change its headers anymore.

```js
// app/actions.js
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function rememberSeat(formData) {
  const cookieStore = await cookies();
  cookieStore.set("seat", formData.get("seat"), {
    maxAge: 60 * 60 * 24 * 7,
  });
  revalidatePath("/");
}

export async function forgetSeat() {
  const cookieStore = await cookies();
  cookieStore.delete("seat");
  revalidatePath("/");
}
```

`set(name, value, options)` takes optional settings: `maxAge` is the lifetime in seconds (without it, the cookie disappears when the browser closes), and `httpOnly: true` hides it from browser JavaScript. Calling `revalidatePath("/")` afterwards re-renders the page so it can read the new value.
=== task
The Recipe Box page already reads a `theme` cookie and puts it on `<main className=...>`. Write the two actions in `app/actions.js`:

1. `setTheme(formData)`: read `formData.get("theme")` and set the `theme` cookie to it with the option `maxAge: 60 * 60 * 24 * 365` (one year). Then call `revalidatePath("/")`.
2. `resetTheme()`: delete the `theme` cookie, then call `revalidatePath("/")`.
=== hint
Each action starts with `const cookieStore = await cookies();`. Import `revalidatePath` from `next/cache`.
=== starter
==> app/page.jsx <==
import { cookies } from "next/headers";
import { setTheme, resetTheme } from "@/app/actions";

export default async function Home() {
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value ?? "light";
  return (
    <main className={theme}>
      <h1>Recipe Box</h1>
      <p>Current theme: {theme}</p>
      <form action={setTheme}>
        <input type="hidden" name="theme" value="dark" />
        <button>Dark</button>
      </form>
      <form action={setTheme}>
        <input type="hidden" name="theme" value="sepia" />
        <button>Sepia</button>
      </form>
      <form action={resetTheme}>
        <button>Reset</button>
      </form>
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";

export async function setTheme(formData) {
  // Set the theme cookie here
}

export async function resetTheme() {
  // Delete the theme cookie here
}
=== solution
==> app/page.jsx <==
import { cookies } from "next/headers";
import { setTheme, resetTheme } from "@/app/actions";

export default async function Home() {
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value ?? "light";
  return (
    <main className={theme}>
      <h1>Recipe Box</h1>
      <p>Current theme: {theme}</p>
      <form action={setTheme}>
        <input type="hidden" name="theme" value="dark" />
        <button>Dark</button>
      </form>
      <form action={setTheme}>
        <input type="hidden" name="theme" value="sepia" />
        <button>Sepia</button>
      </form>
      <form action={resetTheme}>
        <button>Reset</button>
      </form>
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function setTheme(formData) {
  const cookieStore = await cookies();
  cookieStore.set("theme", formData.get("theme"), {
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/");
}

export async function resetTheme() {
  const cookieStore = await cookies();
  cookieStore.delete("theme");
  revalidatePath("/");
}
=== tests
expr | Clicking Dark stores theme=dark in a cookie | (await $submit("input[value=dark]"), $cookie("theme") === "dark")
expr | After choosing Sepia, the page shows the sepia theme | (await $submit("input[value=sepia]"), !!$("main.sepia") && $text().includes("Current theme: sepia"))
expr | Reset deletes the cookie and goes back to light | (await $submit("input[value=dark]"), await $submit($$("form")[2]), $cookie("theme") === undefined && !!$("main.light"))
code | The cookie lasts one year with maxAge | /maxAge:\s*(60\s*\*\s*60\s*\*\s*24\s*\*\s*365|31536000)/
code | The actions call revalidatePath | /revalidatePath\(\s*["']\/["']\s*\)/
