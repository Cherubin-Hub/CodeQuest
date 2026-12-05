---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put cookies, proxy and environment variables together! The Riverside Rowing Club wants a members area: members sign in with their name and the secret club code, see a personal welcome, and can sign out again. Visitors without a membership cookie should never reach the members page.

You've done every piece of this before. Take it one file at a time: the actions first, then the proxy, then the pages.
=== task
The secret code is `CLUB_CODE` in the read-only `.env.local`. Never type it into your code.

1. `app/actions.js` (`"use server"`):
   - `login(formData)`: if `formData.get("code")` equals `process.env.CLUB_CODE`, set a `member` cookie to the trimmed `name` field and `redirect("/members")`. Otherwise `redirect("/login?error=1")`.
   - `logout()`: delete the `member` cookie and `redirect("/")`.
2. `proxy.js`: redirect to `/login` when there's no `member` cookie, with `matcher: "/members/:path*"`.
3. `app/members/page.jsx`: read the `member` cookie and show `Welcome back, {name}!` in the `h1`. Below it, add a form with `action={logout}` and a button `Sign out`.
4. `app/login/page.jsx`: when `searchParams` has `error`, show `<p className="error">Wrong club code</p>` above the form.
=== hint
`searchParams` is a Promise: `const { error } = await searchParams;`. In the members page, `(await cookies()).get("member")?.value` gives the name.
=== setup
==> .env.local <==
CLUB_CODE=oars-up-77
=== starter
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Riverside Rowing Club</h1>
      <Link href="/members">Members area</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default async function LoginPage({ searchParams }) {
  return (
    <main>
      <h1>Member Login</h1>
      {/* Show the error message here */}
      <form action={login}>
        <input name="name" placeholder="Your name" required />
        <input name="code" type="password" placeholder="Club code" required />
        <button>Sign in</button>
      </form>
    </main>
  );
}

==> app/members/page.jsx <==
export default async function MembersPage() {
  return <h1>Welcome back!</h1>;
}

==> app/actions.js <==
"use server";

export async function login(formData) {
  // Check the code, set the member cookie, redirect
}

export async function logout() {
  // Delete the member cookie, redirect home
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Riverside Rowing Club</h1>
      <Link href="/members">Members area</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default async function LoginPage({ searchParams }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>Member Login</h1>
      {error && <p className="error">Wrong club code</p>}
      <form action={login}>
        <input name="name" placeholder="Your name" required />
        <input name="code" type="password" placeholder="Club code" required />
        <button>Sign in</button>
      </form>
    </main>
  );
}

==> app/members/page.jsx <==
import { cookies } from "next/headers";
import { logout } from "@/app/actions";

export default async function MembersPage() {
  const cookieStore = await cookies();
  const name = cookieStore.get("member")?.value;
  return (
    <main>
      <h1>Welcome back, {name}!</h1>
      <form action={logout}>
        <button>Sign out</button>
      </form>
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData) {
  if (formData.get("code") !== process.env.CLUB_CODE) {
    redirect("/login?error=1");
  }
  const cookieStore = await cookies();
  cookieStore.set("member", formData.get("name").trim(), { httpOnly: true });
  redirect("/members");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("member");
  redirect("/");
}

==> proxy.js <==
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("member")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/members/:path*",
};
=== tests
expr | Without a cookie, /members redirects to /login | (await $visit("/members"), $path() === "/login")
expr | The right code signs you in and greets you by name | (await $visit("/login"), await $type("input[name=name]", "Rosa"), await $type("input[name=code]", "oars-up-77"), await $submit("form"), $path() === "/members" && $text("h1") === "Welcome back, Rosa!" && $cookie("member") === "Rosa")
expr | A wrong code shows Wrong club code and sets no cookie | (await $visit("/login"), await $type("input[name=name]", "Rosa"), await $type("input[name=code]", "paddle"), await $submit("form"), $path() === "/login" && $text(".error") === "Wrong club code" && $cookie("member") === undefined)
expr | Sign out deletes the cookie and goes home | (await $visit("/login"), await $type("input[name=name]", "Rosa"), await $type("input[name=code]", "oars-up-77"), await $submit("form"), await $submit("form"), $path() === "/" && $cookie("member") === undefined)
nocode | The club code isn't typed into the code | /oars-up-77/
