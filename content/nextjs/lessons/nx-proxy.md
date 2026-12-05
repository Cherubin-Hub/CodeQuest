---
title: Guarding Pages with Proxy
kind: theory_practice
---
=== theory
Some pages should only open for signed-in visitors. You could check the cookie in every page, but Next.js offers one central place that runs **before** a route renders: `proxy.js` in the project root, next to the `app` folder. (Before Next.js 16 this file was called *Middleware*.)

```js
// proxy.js
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("pass")) {
    return NextResponse.redirect(new URL("/tickets", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/backstage/:path*",
};
```

The exported `proxy` function gets the incoming `request`, which has `request.cookies.has()` and `.get()`. It can redirect elsewhere (`new URL(path, request.url)` builds a full address) or let the request continue with `NextResponse.next()`.

The `matcher` decides where proxy runs. `/backstage/:path*` covers `/backstage` and everything below it. Without a matcher it would run on every request, including the page you redirect to!

Proxy is a quick first check. Pages and actions handling private data should still verify the user themselves.
=== task
The space station's crew quarters at `/account` (and `/account/settings`) need protection. Create `proxy.js` in the project root:

1. Export a function `proxy(request)`.
2. If the request has no `session` cookie, redirect to `/login` using `NextResponse.redirect(new URL("/login", request.url))`.
3. Otherwise return `NextResponse.next()`.
4. Export `config` with `matcher: "/account/:path*"`.

The login page and its action (which sets the `session` cookie) already work.
=== hint
Import `NextResponse` from `next/server`, and check with `request.cookies.has("session")`.
=== starter
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Orbit Station Seven</h1>
      <Link href="/account">Crew quarters</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default function LoginPage() {
  return (
    <main>
      <h1>Crew Login</h1>
      <form action={login}>
        <button>Scan badge</button>
      </form>
    </main>
  );
}

==> app/account/page.jsx <==
export default function AccountPage() {
  return <h1>Crew Quarters</h1>;
}

==> app/account/settings/page.jsx <==
export default function SettingsPage() {
  return <h1>Quarters Settings</h1>;
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login() {
  const cookieStore = await cookies();
  cookieStore.set("session", "crew-42", { httpOnly: true });
  redirect("/account");
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Orbit Station Seven</h1>
      <Link href="/account">Crew quarters</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default function LoginPage() {
  return (
    <main>
      <h1>Crew Login</h1>
      <form action={login}>
        <button>Scan badge</button>
      </form>
    </main>
  );
}

==> app/account/page.jsx <==
export default function AccountPage() {
  return <h1>Crew Quarters</h1>;
}

==> app/account/settings/page.jsx <==
export default function SettingsPage() {
  return <h1>Quarters Settings</h1>;
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login() {
  const cookieStore = await cookies();
  cookieStore.set("session", "crew-42", { httpOnly: true });
  redirect("/account");
}

==> proxy.js <==
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/account/:path*",
};
=== tests
expr | Visiting /account without a session redirects to /login | (await $visit("/account"), $path() === "/login")
expr | /account/settings is protected too | (await $visit("/account/settings"), $path() === "/login")
expr | The home page and login page still open | (await $visit("/"), $path() === "/" && $text("h1") === "Orbit Station Seven") && (await $visit("/login"), $text("h1") === "Crew Login")
expr | After logging in, /account shows Crew Quarters | (await $visit("/login"), await $submit("form"), await $visit("/account"), $path() === "/account" && $text("h1") === "Crew Quarters")
code | proxy.js exports a matcher config | /export\s+const\s+config\s*=\s*\{[\s\S]*matcher/
