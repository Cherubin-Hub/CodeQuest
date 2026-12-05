---
title: Reading Cookies
kind: theory_practice
---
=== theory
A **cookie** is a small named value the browser stores for a site and sends back with every request. That makes it perfect for remembering things between visits: a chosen language, a theme, a login session.

Server Components can read the cookies of the current request with `cookies()` from `next/headers`. In Next.js 16 it is **async**, so you await it to get the cookie store:

```jsx
// app/page.jsx
import { cookies } from "next/headers";

export default async function Home() {
  const cookieStore = await cookies();
  const units = cookieStore.get("units")?.value ?? "metric";
  return <p>Showing temperatures in {units} units.</p>;
}
```

`cookieStore.get(name)` returns an object like `{ name, value }`, or `undefined` when the cookie doesn't exist. That's why the example uses `?.value` and falls back to a default with `??`. There's also `cookieStore.has(name)` for a simple yes/no check.

Reading a cookie makes the page depend on each request, so Next.js renders it fresh for every visitor.
=== task
The museum's language buttons (in the read-only `components/LanguagePicker.jsx`) already save a `lang` cookie with the value `en`, `es` or `nl`. You'll learn how that works in the next lesson.

Make `app/page.jsx` greet visitors in their language:
1. Make `Home` async, await `cookies()` and read the `lang` cookie's value, using `"en"` when it's missing.
2. Show the matching text from the `greetings` object in the `h1`: `Welcome to the museum`, `Bienvenidos al museo` or `Welkom in het museum`.
=== hint
`const lang = cookieStore.get("lang")?.value ?? "en";` then `<h1>{greetings[lang]}</h1>`.
=== setup
==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function chooseLanguage(lang) {
  const cookieStore = await cookies();
  cookieStore.set("lang", lang);
  revalidatePath("/");
}

==> components/LanguagePicker.jsx <==
"use client";
import { chooseLanguage } from "@/app/actions";

export default function LanguagePicker() {
  return (
    <div>
      <button data-lang="en" onClick={() => chooseLanguage("en")}>English</button>
      <button data-lang="es" onClick={() => chooseLanguage("es")}>Español</button>
      <button data-lang="nl" onClick={() => chooseLanguage("nl")}>Nederlands</button>
    </div>
  );
}
=== starter
import LanguagePicker from "@/components/LanguagePicker";

const greetings = {
  en: "Welcome to the museum",
  es: "Bienvenidos al museo",
  nl: "Welkom in het museum",
};

export default function Home() {
  return (
    <main>
      <h1>Welcome to the museum</h1>
      <LanguagePicker />
    </main>
  );
}
=== solution
import { cookies } from "next/headers";
import LanguagePicker from "@/components/LanguagePicker";

const greetings = {
  en: "Welcome to the museum",
  es: "Bienvenidos al museo",
  nl: "Welkom in het museum",
};

export default async function Home() {
  const cookieStore = await cookies();
  const lang = cookieStore.get("lang")?.value ?? "en";
  return (
    <main>
      <h1>{greetings[lang]}</h1>
      <LanguagePicker />
    </main>
  );
}
=== tests
expr | Without a cookie, the greeting is in English | $text("h1") === "Welcome to the museum"
expr | Choosing Español shows Bienvenidos al museo | (await $click("button[data-lang='es']"), $text("h1") === "Bienvenidos al museo")
expr | Choosing Nederlands shows Welkom in het museum | (await $click("button[data-lang='nl']"), $text("h1") === "Welkom in het museum")
expr | Switching back to English works | (await $click("button[data-lang='nl']"), await $click("button[data-lang='en']"), $text("h1") === "Welcome to the museum")
code | The page awaits cookies() | /await\s+cookies\(\)/
