---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put the whole Routing chapter to work! The Riverside Sound festival needs a small site: a lineup page, a page for every artist, and an FAQ page tucked into a route group. You'll use nested folders, `Link`, a dynamic `[slug]` segment with `await params`, and a private folder for a shared component.

The artist data is ready in `lib/data.js`. Plan your folders first, then fill in the pages one at a time and check each one in the Preview as you go.
=== task
Build these files (the home page already links to `/lineup` and `/faq`):

1. `app/_components/BackLink.jsx`: default export `BackLink`, a `Link` to `/` with the text `Back to home`.
2. `app/lineup/page.jsx`: an `h1` with `Lineup` and a `ul` with one `li` per artist from `await getArtists()`. Each `li` holds a `Link` to `/lineup/<slug>` showing the artist's `name`.
3. `app/lineup/[slug]/page.jsx`: an `async` page that awaits `params` and loads the artist with `await getArtist(slug)`. Render an `h1` with the artist's `name`, a `p` with `Stage: ` and the `stage` (e.g. `Stage: Lakeside`), and `<BackLink />`. If no artist is found, render just `<h1>Artist not found</h1>`.
4. `app/(info)/faq/page.jsx`: shown at `/faq`, with an `h1` that says `FAQ` and `<BackLink />`.
=== hint
Import the shared link with `import BackLink from "@/app/_components/BackLink";`. The artist link's `href` is `` `/lineup/${artist.slug}` ``.
=== setup
==> lib/data.js <==
const artists = [
  { slug: "nova-tide", name: "Nova Tide", stage: "Lakeside" },
  { slug: "the-paper-kites", name: "The Paper Kites", stage: "Main Stage" },
  { slug: "dj-marmalade", name: "DJ Marmalade", stage: "The Barn" },
  { slug: "copper-owls", name: "Copper Owls", stage: "Main Stage" },
];

export async function getArtists() {
  return artists;
}

export async function getArtist(slug) {
  return artists.find((a) => a.slug === slug) ?? null;
}
=== starter
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Riverside Sound</h1>
      <nav>
        <Link href="/lineup">Lineup</Link>
        <Link href="/faq">FAQ</Link>
      </nav>
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Riverside Sound</h1>
      <nav>
        <Link href="/lineup">Lineup</Link>
        <Link href="/faq">FAQ</Link>
      </nav>
    </main>
  );
}

==> app/_components/BackLink.jsx <==
import Link from "next/link";

export default function BackLink() {
  return <Link href="/">Back to home</Link>;
}

==> app/lineup/page.jsx <==
import Link from "next/link";
import { getArtists } from "@/lib/data";

export default async function LineupPage() {
  const artists = await getArtists();

  return (
    <main>
      <h1>Lineup</h1>
      <ul>
        {artists.map((artist) => (
          <li key={artist.slug}>
            <Link href={`/lineup/${artist.slug}`}>{artist.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/lineup/[slug]/page.jsx <==
import BackLink from "@/app/_components/BackLink";
import { getArtist } from "@/lib/data";

export default async function ArtistPage({ params }) {
  const { slug } = await params;
  const artist = await getArtist(slug);

  if (!artist) return <h1>Artist not found</h1>;

  return (
    <main>
      <h1>{artist.name}</h1>
      <p>Stage: {artist.stage}</p>
      <BackLink />
    </main>
  );
}

==> app/(info)/faq/page.jsx <==
import BackLink from "@/app/_components/BackLink";

export default function FaqPage() {
  return (
    <main>
      <h1>FAQ</h1>
      <BackLink />
    </main>
  );
}
=== tests
expr | The lineup lists every artist with a link | (await $click("a[href='/lineup']"), $path() === "/lineup" && $text("h1") === "Lineup" && $$("ul li a").length === 4 && $text("li a") === "Nova Tide")
expr | Clicking an artist opens their page | (await $visit("/lineup"), await $click("a[href='/lineup/dj-marmalade']"), $path() === "/lineup/dj-marmalade" && $text("h1") === "DJ Marmalade" && $text("p") === "Stage: The Barn")
expr | An unknown artist shows Artist not found | (await $visit("/lineup/nobody"), $text("h1") === "Artist not found")
expr | /faq comes from the (info) group and links home | typeof $exports("app/(info)/faq/page.jsx").default === "function" && (await $visit("/faq"), $text("h1") === "FAQ" && $text("a[href='/']") === "Back to home")
expr | BackLink works from an artist page | typeof $exports("app/_components/BackLink.jsx").default === "function" && (await $visit("/lineup/nova-tide"), await $click("a[href='/']"), $path() === "/" && $text("h1") === "Riverside Sound")
