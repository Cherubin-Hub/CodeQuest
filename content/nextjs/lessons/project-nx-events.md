---
title: Final Project: Event Board
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and the whole level is complete!

The town of Maple Hollow wants a **community event board**: one place where neighbors can see what's happening, open the details of an event, add their own events, and show they're going. Other apps in town also want the event list as JSON.

You'll build the whole app from an almost empty editor:

- a **shared layout** with a nav bar and a metadata title template
- a **list page** with every event
- a **dynamic event page** at `/events/[id]` that calls `notFound()` for unknown ids
- a **form** on `/new` that adds an event with a **Server Action**
- an **RSVP button** as a **Client Component** that counts who's going
- **route handlers** under `/api/events` that return JSON

That pulls together almost everything from the Beginner level: routing and dynamic segments, layouts and metadata, Server and Client Components, data fetching, navigation with `Link`, Server Actions with `redirect` and `revalidatePath`, and route handlers. The events are stored by the read-only `lib/events.js`.

A few tips:

- **Build one route at a time.** Get the list page working, then the detail page, then the form. Run the tests often; each requirement is checked on its own.
- **Server first, client only where needed.** Pages and the layout stay Server Components. Only the RSVP button needs `"use client"`, because it uses `useState` and `onClick`.
- **Remember to await.** `params` is a Promise, and so are the functions in `lib/events.js`.
=== task
1. `app/layout.jsx`: a root layout with `<html lang="en">` and `<body>`. Inside the body, a `<nav>` with a `Link` to `/` with the text `Events` and a `Link` to `/new` with the text `Add event`. Export `metadata` with the title template `%s | Event Board` and the default title `Event Board`.
2. `app/page.jsx`: an `h1` `Upcoming Events` and a `<ul className="events">` with one `<li>` per event from `getEvents()`. Each `li` holds a `Link` to `/events/{id}` with the event's `title`.
3. `app/events/[id]/page.jsx`: show the event's `title` in an `h1` and `<p className="details">{date} at {location}</p>`. Call `notFound()` for unknown ids. Add `generateMetadata` so the page title is the event's title (the template adds the rest).
4. `app/not-found.jsx`: show an `h1` `Event not found`.
5. `components/RsvpButton.jsx`: a Client Component that receives a `going` prop and renders `<button className="rsvp">Going: {count}</button>`. The count starts at `going` and goes up by 1 on every click. Show it on the event page with `<RsvpButton going={event.going} />`.
6. `app/actions.js` (`"use server"`): `addEvent(formData)` reads `title`, `date` and `location` (trimmed), calls `await saveEvent({ title, date, location })`, then `revalidatePath("/")` and `redirect("/")`.
7. `app/new/page.jsx`: an `h1` `Add an Event` and a form with `action={addEvent}`, inputs named `title`, `date` and `location`, and a button `Save event`.
8. `app/api/events/route.js`: `GET` returns all events as JSON.
9. `app/api/events/[id]/route.js`: `GET` returns the matching event as JSON, or `{ error: "Event not found" }` with status `404`.
=== hint
Start with the layout and the list page, then copy the `params` + `notFound()` pattern from the festival challenge for the detail page. The RSVP button only needs one `useState(going)` and an `onClick` that adds 1. In the route handlers, use `NextResponse.json(data)` and pass `{ status: 404 }` as the second argument when the event doesn't exist. Remember that dynamic handlers get `params` from the second argument: `GET(request, { params })`.
=== setup
==> lib/events.js <==
const events = [
  { id: "1", title: "Park Cleanup", date: "Saturday, May 9", location: "Willow Park", going: 12 },
  { id: "2", title: "Board Game Night", date: "Friday, May 15", location: "Maple Library", going: 8 },
  { id: "3", title: "Farmers Market", date: "Sunday, May 17", location: "Town Square", going: 30 },
];

export async function getEvents() {
  return events;
}

export async function getEvent(id) {
  return events.find((event) => event.id === id) ?? null;
}

export async function saveEvent({ title, date, location }) {
  const event = { id: String(events.length + 1), title, date, location, going: 0 };
  events.push(event);
  return event;
}
=== starter
==> app/layout.jsx <==
// Root layout: metadata (title template), a <nav> with links, then {children}
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

==> app/page.jsx <==
// List page: load the events and link to each one
export default async function Home() {
  return (
    <main>
      <h1>Upcoming Events</h1>
    </main>
  );
}

==> app/actions.js <==
"use server";
// addEvent(formData): read the fields, save the event, revalidate and redirect

==> components/RsvpButton.jsx <==
"use client";
// A button that counts who's going

export default function RsvpButton({ going }) {
  return <button className="rsvp">Going: {going}</button>;
}

// Still to create:
// - app/events/[id]/page.jsx (event details, notFound, generateMetadata)
// - app/not-found.jsx
// - app/new/page.jsx (the form)
// - app/api/events/route.js and app/api/events/[id]/route.js
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Event Board",
    default: "Event Board",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Events</Link>
          <Link href="/new">Add event</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getEvents } from "@/lib/events";

export default async function Home() {
  const events = await getEvents();
  return (
    <main>
      <h1>Upcoming Events</h1>
      <ul className="events">
        {events.map((event) => (
          <li key={event.id}>
            <Link href={`/events/${event.id}`}>{event.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/events/[id]/page.jsx <==
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/events";
import RsvpButton from "@/components/RsvpButton";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getEvent(id);
  return { title: event ? event.title : "Not found" };
}

export default async function EventPage({ params }) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) {
    notFound();
  }
  return (
    <main>
      <h1>{event.title}</h1>
      <p className="details">
        {event.date} at {event.location}
      </p>
      <RsvpButton going={event.going} />
    </main>
  );
}

==> app/not-found.jsx <==
export default function NotFound() {
  return (
    <main>
      <h1>Event not found</h1>
    </main>
  );
}

==> components/RsvpButton.jsx <==
"use client";
import { useState } from "react";

export default function RsvpButton({ going }) {
  const [count, setCount] = useState(going);
  return (
    <button className="rsvp" onClick={() => setCount(count + 1)}>
      Going: {count}
    </button>
  );
}

==> app/actions.js <==
"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveEvent } from "@/lib/events";

export async function addEvent(formData) {
  const title = (formData.get("title") || "").trim();
  const date = (formData.get("date") || "").trim();
  const location = (formData.get("location") || "").trim();
  await saveEvent({ title, date, location });
  revalidatePath("/");
  redirect("/");
}

==> app/new/page.jsx <==
import { addEvent } from "@/app/actions";

export const metadata = {
  title: "Add an Event",
};

export default function NewEventPage() {
  return (
    <main>
      <h1>Add an Event</h1>
      <form action={addEvent}>
        <input name="title" placeholder="Title" required />
        <input name="date" placeholder="Date" required />
        <input name="location" placeholder="Location" required />
        <button>Save event</button>
      </form>
    </main>
  );
}

==> app/api/events/route.js <==
import { NextResponse } from "next/server";
import { getEvents } from "@/lib/events";

export async function GET() {
  const events = await getEvents();
  return NextResponse.json(events);
}

==> app/api/events/[id]/route.js <==
import { NextResponse } from "next/server";
import { getEvent } from "@/lib/events";

export async function GET(request, { params }) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  return NextResponse.json(event);
}
=== tests
expr | The home page lists all 3 events with the default title Event Board | $text("h1") === "Upcoming Events" && $$("ul.events li a").length === 3 && $text("ul.events li a") === "Park Cleanup" && $meta().title === "Event Board"
expr | Every page has a nav with links to Events and Add event | $text("nav a[href='/']") === "Events" && $text("nav a[href='/new']") === "Add event" && (await $visit("/events/2"), $text("nav a[href='/new']") === "Add event")
expr | Clicking an event opens /events/{id} with its title and details | (await $click("a[href='/events/2']"), $path() === "/events/2" && $text("h1") === "Board Game Night" && $text(".details") === "Friday, May 15 at Maple Library")
expr | The event page title uses the template | (await $visit("/events/3"), $meta().title === "Farmers Market | Event Board")
expr | An unknown event id shows Event not found | (await $visit("/events/99"), $text("h1") === "Event not found")
expr | The RSVP button starts at the event's going count | (await $visit("/events/1"), $text("button.rsvp") === "Going: 12")
expr | Clicking RSVP counts up by 1 each time | (await $visit("/events/1"), await $click("button.rsvp"), await $click("button.rsvp"), $text("button.rsvp") === "Going: 14")
expr | RsvpButton is a Client Component | $isClient("components/RsvpButton.jsx")
expr | /new shows the Add an Event form | (await $visit("/new"), $text("h1") === "Add an Event" && !!$("form input[name=title]") && !!$("form input[name=date]") && !!$("form input[name=location]") && $text("form button") === "Save event")
expr | Saving the form adds the event and goes back to the list | (await $visit("/new"), await $type("input[name=title]", "  Bake Sale "), await $type("input[name=date]", "Saturday, May 23"), await $type("input[name=location]", "Town Hall"), await $submit("form"), $path() === "/" && $$("ul.events li").length === 4 && $text("ul.events li:last-child") === "Bake Sale")
expr | A new event gets its own detail page | (await $visit("/new"), await $type("input[name=title]", "Bake Sale"), await $type("input[name=date]", "Saturday, May 23"), await $type("input[name=location]", "Town Hall"), await $submit("form"), await $click("a[href='/events/4']"), $text("h1") === "Bake Sale" && $text(".details") === "Saturday, May 23 at Town Hall" && $text("button.rsvp") === "Going: 0")
expr | GET /api/events returns all 3 events as JSON | ((r) => r.status === 200 && Array.isArray(r.json) && r.json.length === 3 && r.json[0].title === "Park Cleanup")(await $fetch("/api/events"))
expr | GET /api/events/{id} returns one event, or a 404 error for unknown ids | ((r) => r.status === 200 && r.json?.title === "Board Game Night")(await $fetch("/api/events/2")) && ((r) => r.status === 404 && r.json?.error === "Event not found")(await $fetch("/api/events/99"))
