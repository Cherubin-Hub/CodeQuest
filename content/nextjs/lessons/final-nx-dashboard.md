---
title: Final: Shelter Staff Dashboard
kind: mastery
xp: 40
gems: 10
---
=== theory
The Happy Paws animal shelter needs a staff dashboard. Volunteers sign in with their name and the staff code, see who is waiting for a home, and sign out at the end of their shift. The shelter's adoption website also needs a public API with the animal list.

This is the full-stack finale: Server Actions with cookies and `redirect`, a proxy guarding private pages, environment variables, a Server Component reading data, and a route handler. The animals are in the read-only `lib/shelter.js`.
=== task
1. `app/actions.js`: `login(formData)` checks that `formData.get("code")` equals `process.env.STAFF_CODE`. If not, `redirect("/login?error=1")`. If it does, set a `staff` cookie to the trimmed `name` and `redirect("/dashboard")`. `logout()` deletes the `staff` cookie and redirects to `/login`.
2. `proxy.js`: without a `staff` cookie, redirect to `/login`. Matcher: `/dashboard/:path*`.
3. `app/login/page.jsx`: already has the form. Show `<p className="error">Wrong staff code</p>` when `searchParams` has `error`.
4. `app/dashboard/page.jsx`: an `h1` `Hello, {name}` (from the cookie), `<p className="available">Available: {count}</p>` with the number of animals whose `status` is `"available"` (use `getAnimals()`), and a form with `action={logout}` and a button `Sign out`.
5. `app/api/animals/route.js`: `GET` returns all animals as JSON, or only those with a matching `status` when the URL has `?status=`.
=== hint
In the dashboard: `const animals = await getAnimals();` then `animals.filter((a) => a.status === "available").length`.
=== setup
==> .env.local <==
STAFF_CODE=wagging-tails-9

==> lib/shelter.js <==
const animals = [
  { id: 1, name: "Biscuit", species: "dog", status: "available" },
  { id: 2, name: "Pepper", species: "cat", status: "adopted" },
  { id: 3, name: "Juniper", species: "rabbit", status: "available" },
  { id: 4, name: "Moose", species: "dog", status: "available" },
  { id: 5, name: "Clementine", species: "cat", status: "adopted" },
];

export async function getAnimals() {
  return animals;
}
=== starter
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Happy Paws Shelter</h1>
      <Link href="/dashboard">Staff dashboard</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default async function LoginPage({ searchParams }) {
  return (
    <main>
      <h1>Staff Login</h1>
      <form action={login}>
        <input name="name" placeholder="Your name" required />
        <input name="code" type="password" placeholder="Staff code" required />
        <button>Sign in</button>
      </form>
    </main>
  );
}

==> app/actions.js <==
"use server";

export async function login(formData) {}

export async function logout() {}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Happy Paws Shelter</h1>
      <Link href="/dashboard">Staff dashboard</Link>
    </main>
  );
}

==> app/login/page.jsx <==
import { login } from "@/app/actions";

export default async function LoginPage({ searchParams }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>Staff Login</h1>
      {error && <p className="error">Wrong staff code</p>}
      <form action={login}>
        <input name="name" placeholder="Your name" required />
        <input name="code" type="password" placeholder="Staff code" required />
        <button>Sign in</button>
      </form>
    </main>
  );
}

==> app/actions.js <==
"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData) {
  if (formData.get("code") !== process.env.STAFF_CODE) {
    redirect("/login?error=1");
  }
  const cookieStore = await cookies();
  cookieStore.set("staff", formData.get("name").trim(), { httpOnly: true });
  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("staff");
  redirect("/login");
}

==> proxy.js <==
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("staff")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/dashboard/:path*",
};

==> app/dashboard/page.jsx <==
import { cookies } from "next/headers";
import { getAnimals } from "@/lib/shelter";
import { logout } from "@/app/actions";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const name = cookieStore.get("staff")?.value;
  const animals = await getAnimals();
  const count = animals.filter((animal) => animal.status === "available").length;
  return (
    <main>
      <h1>Hello, {name}</h1>
      <p className="available">Available: {count}</p>
      <form action={logout}>
        <button>Sign out</button>
      </form>
    </main>
  );
}

==> app/api/animals/route.js <==
import { NextResponse } from "next/server";
import { getAnimals } from "@/lib/shelter";

export async function GET(request) {
  const status = request.nextUrl.searchParams.get("status");
  const animals = await getAnimals();
  if (!status) {
    return NextResponse.json(animals);
  }
  return NextResponse.json(animals.filter((animal) => animal.status === status));
}
=== tests
expr | /dashboard without a cookie redirects to /login | (await $visit("/dashboard"), $path() === "/login")
expr | The right code opens the dashboard with the name and Available: 3 | (await $visit("/login"), await $type("input[name=name]", "Sam"), await $type("input[name=code]", "wagging-tails-9"), await $submit("form"), $path() === "/dashboard" && $text("h1") === "Hello, Sam" && $text(".available") === "Available: 3")
expr | A wrong code shows Wrong staff code and sets no cookie | (await $visit("/login"), await $type("input[name=name]", "Sam"), await $type("input[name=code]", "meow"), await $submit("form"), $path() === "/login" && $text(".error") === "Wrong staff code" && $cookie("staff") === undefined)
expr | The API returns all 5 animals, or the 3 available ones with ?status=available | (await $fetch("/api/animals")).json?.length === 5 && ((r) => r.json?.length === 3 && r.json.every((a) => a.status === "available"))(await $fetch("/api/animals?status=available"))
expr | Signing out deletes the cookie and guards the dashboard again | (await $visit("/login"), await $type("input[name=name]", "Sam"), await $type("input[name=code]", "wagging-tails-9"), await $submit("form"), await $submit("form"), await $visit("/dashboard"), $path() === "/login" && $cookie("staff") === undefined)
