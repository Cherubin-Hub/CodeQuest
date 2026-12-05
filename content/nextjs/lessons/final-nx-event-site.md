---
title: Final: Festival Website
kind: mastery
xp: 40
gems: 10
---
=== theory
The Riverlight Festival needs its website, and you're the developer! Visitors want to browse the schedule, filter it by day, open a page for each artist, and get a friendly message when a link is wrong.

This challenge uses routing, layouts, metadata, dynamic pages, `notFound()` and `searchParams`. The line-up is ready in the read-only `lib/festival.js`.
=== task
1. `app/layout.jsx`: a root layout with `<html lang="en">`, `<body>`, and a `<header>` containing a `Link` to `/` with the text `Riverlight Festival`. Export `metadata` with the title template `%s | Riverlight Festival` and the default title `Riverlight Festival`.
2. `app/page.jsx`: an `h1` `Schedule`, links `All days` (`/`), `Friday` (`/?day=friday`) and `Saturday` (`/?day=saturday`), and a `<ul className="schedule">` with one `<li>` per artist from `getArtists(day)` (where `day` comes from the awaited `searchParams`). Each `li` holds a `Link` to `/artists/{slug}` with the artist's `name`.
3. `app/artists/[slug]/page.jsx`: show the artist's `name` in an `h1` and `<p className="slot">{stage} stage, {time}</p>`. Call `notFound()` for unknown slugs. Add `generateMetadata` so the page title is the artist's name (the template adds the rest).
4. `app/not-found.jsx`: show an `h1` `This stage is empty`.
=== hint
In `generateMetadata`, await `params`, load the artist and return `{ title: artist ? artist.name : "Not found" }`.
=== setup
==> lib/festival.js <==
const artists = [
  { slug: "the-paper-moons", name: "The Paper Moons", day: "friday", stage: "River", time: "18:00" },
  { slug: "dj-saltwater", name: "DJ Saltwater", day: "friday", stage: "Forest", time: "21:30" },
  { slug: "copper-choir", name: "Copper Choir", day: "saturday", stage: "River", time: "17:00" },
  { slug: "nova-and-the-kites", name: "Nova and the Kites", day: "saturday", stage: "Meadow", time: "20:00" },
];

export async function getArtists(day) {
  return day ? artists.filter((artist) => artist.day === day) : artists;
}

export async function getArtist(slug) {
  return artists.find((artist) => artist.slug === slug) ?? null;
}
=== starter
==> app/layout.jsx <==
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

==> app/page.jsx <==
export default async function Home({ searchParams }) {
  return (
    <main>
      <h1>Schedule</h1>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Riverlight Festival",
    default: "Riverlight Festival",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Riverlight Festival</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getArtists } from "@/lib/festival";

export default async function Home({ searchParams }) {
  const { day } = await searchParams;
  const artists = await getArtists(day);
  return (
    <main>
      <h1>Schedule</h1>
      <nav>
        <Link href="/">All days</Link>
        <Link href="/?day=friday">Friday</Link>
        <Link href="/?day=saturday">Saturday</Link>
      </nav>
      <ul className="schedule">
        {artists.map((artist) => (
          <li key={artist.slug}>
            <Link href={`/artists/${artist.slug}`}>{artist.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/artists/[slug]/page.jsx <==
import { notFound } from "next/navigation";
import { getArtist } from "@/lib/festival";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  return { title: artist ? artist.name : "Not found" };
}

export default async function ArtistPage({ params }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) {
    notFound();
  }
  return (
    <main>
      <h1>{artist.name}</h1>
      <p className="slot">
        {artist.stage} stage, {artist.time}
      </p>
    </main>
  );
}

==> app/not-found.jsx <==
export default function NotFound() {
  return (
    <main>
      <h1>This stage is empty</h1>
    </main>
  );
}
=== tests
expr | The home page lists all 4 artists with the default title | $$("ul.schedule li a").length === 4 && $meta().title === "Riverlight Festival"
expr | The Saturday link shows only the 2 Saturday artists | (await $click("a[href='/?day=saturday']"), $url() === "/?day=saturday" && $$("ul.schedule li").length === 2 && $text("ul.schedule").includes("Copper Choir"))
expr | An artist page shows the name, slot and title | (await $click("a[href='/artists/dj-saltwater']"), $text("h1") === "DJ Saltwater" && $text(".slot") === "Forest stage, 21:30" && $meta().title === "DJ Saltwater | Riverlight Festival")
expr | Every page has the header link home | (await $visit("/artists/copper-choir"), $text("header a[href='/']") === "Riverlight Festival")
expr | An unknown artist shows This stage is empty | (await $visit("/artists/mystery-band"), $text("h1") === "This stage is empty")
