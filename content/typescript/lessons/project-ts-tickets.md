---
title: Final Project: Event Ticketing
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and the level is complete!

You're building the brain of a small **box office**: the program that sells tickets for concerts, matches and plays. It has three parts:

- **Typed models**: an enum for event categories, a union for ticket tiers, interfaces for events and tickets, and a booking result that is either a success or a failure.
- **A `BoxOffice` class** that books tickets (refusing sold-out or unknown events), cancels them and prices them by tier.
- **A summary report** with seats sold and revenue per event, plus the grand total.

It pulls together everything from this level: basic and literal types, typed functions, interfaces with `readonly` fields, string enums, discriminated unions and narrowing, a generic function with a constraint, utility types (`Pick` and `Record`) and a class with private state.

A few tips:

- **Types first.** Write the enum, union and interfaces before any logic. Once they're right, TypeScript will guide you through the rest.
- **Let the result type do the work.** A `BookingResult` with `ok: true` or `ok: false` means you *must* check `ok` before reading `ticket`, so failures can't slip through.
- **Build in small steps.** Get `ticketPrice` working, then `book`, then `cancel`, then `report`, and run the code after each one.
=== task
Build the box office above the program at the bottom (don't change the program):

1. `enum Category` with string values: `Concert = "CONCERT"`, `Sports = "SPORTS"`, `Theater = "THEATER"`.
2. `type TicketTier = "standard" | "vip"`.
3. `interface EventInfo` with `readonly id: string`, `name: string`, `category: Category`, `basePrice: number` and `capacity: number`.
4. `interface Ticket` with `id: number`, `eventId: string`, `holder: string`, `tier: TicketTier` and `price: number`.
5. `type BookingRequest = Pick<Ticket, "eventId" | "holder" | "tier">` and a discriminated union `type BookingResult = { ok: true; ticket: Ticket } | { ok: false; reason: string }`.
6. `function findById<T extends { id: string }>(items: T[], id: string): T | undefined`, which returns the item with that `id`.
7. `function ticketPrice(event: EventInfo, tier: TicketTier): number`: a standard ticket costs `basePrice`, a VIP ticket costs `basePrice * 1.5`. Use a `Record<TicketTier, number>` for the multipliers.
8. `class BoxOffice` whose constructor takes `events: EventInfo[]`. It keeps its tickets in a **private** `tickets: Ticket[]` array and has:
   - `book(request: BookingRequest): BookingResult`: fails with reason `Unknown event` if no event has that id, or `Sold out` if the event already has `capacity` tickets. Otherwise it creates a ticket priced with `ticketPrice`, with ids counting up from `1` (ids are never reused).
   - `cancel(ticketId: number): boolean`: removes the ticket and returns `true`, or returns `false` if there's no such ticket.
   - `report(): string`: one line per event, in order, then the total, joined with `\n`:
     `<name> (<category>): <sold>/<capacity> sold, $<revenue>`
     `Total revenue: $<total>` (money with 2 decimals).
9. `function bookingMessage(result: BookingResult): string`: `Booked #<id> for <holder>: $<price>` on success (price with 2 decimals), or `Booking failed: <reason>`.

The program should print:
`Booked #1 for Ana: $60.00`
`Booked #2 for Ben: $25.00`
`Booked #3 for Cleo: $37.50`
`Booking failed: Sold out`
`Booking failed: Unknown event`
`Cancelled #2: true`
`Cancelled #2 again: false`
`Booked #4 for Dev: $25.00`
`Rock Night (CONCERT): 1/3 sold, $60.00`
`City Derby (SPORTS): 2/2 sold, $62.50`
`Hamlet (THEATER): 0/100 sold, $0.00`
`Total revenue: $122.50`
=== hint
Start with the types, then `findById` (an array's `find` does the job). Inside `BoxOffice`, use parameter properties (`constructor(private events: EventInfo[]) {}`) and keep a `private nextId = 1` counter. In `book`, return early for each failure: `return { ok: false, reason: "Sold out" };`. To count tickets for an event, `filter` the tickets by `eventId`. In `report`, build an array of lines with a loop, add up the prices with `reduce`, and finish with `lines.join("\n")`. In `bookingMessage`, check `result.ok` first: after that TypeScript knows which side of the union you have.
=== starter
// 1-5. Types: Category, TicketTier, EventInfo, Ticket, BookingRequest, BookingResult

// 6. findById

// 7. ticketPrice

// 8. BoxOffice: book, cancel, report

// 9. bookingMessage

// ---- Don't change the program below ----
const events: EventInfo[] = [
  { id: "rock-night", name: "Rock Night", category: Category.Concert, basePrice: 40, capacity: 3 },
  { id: "derby", name: "City Derby", category: Category.Sports, basePrice: 25, capacity: 2 },
  { id: "hamlet", name: "Hamlet", category: Category.Theater, basePrice: 30, capacity: 100 },
];

const office = new BoxOffice(events);
const requests: BookingRequest[] = [
  { eventId: "rock-night", holder: "Ana", tier: "vip" },
  { eventId: "derby", holder: "Ben", tier: "standard" },
  { eventId: "derby", holder: "Cleo", tier: "vip" },
  { eventId: "derby", holder: "Dev", tier: "standard" },
  { eventId: "opera", holder: "Eli", tier: "standard" },
];

for (const request of requests) {
  console.log(bookingMessage(office.book(request)));
}

console.log(`Cancelled #2: ${office.cancel(2)}`);
console.log(`Cancelled #2 again: ${office.cancel(2)}`);
console.log(bookingMessage(office.book({ eventId: "derby", holder: "Dev", tier: "standard" })));
console.log(office.report());
=== solution
enum Category {
  Concert = "CONCERT",
  Sports = "SPORTS",
  Theater = "THEATER",
}

type TicketTier = "standard" | "vip";

interface EventInfo {
  readonly id: string;
  name: string;
  category: Category;
  basePrice: number;
  capacity: number;
}

interface Ticket {
  id: number;
  eventId: string;
  holder: string;
  tier: TicketTier;
  price: number;
}

type BookingRequest = Pick<Ticket, "eventId" | "holder" | "tier">;

type BookingResult = { ok: true; ticket: Ticket } | { ok: false; reason: string };

function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

const TIER_MULTIPLIER: Record<TicketTier, number> = { standard: 1, vip: 1.5 };

function ticketPrice(event: EventInfo, tier: TicketTier): number {
  return event.basePrice * TIER_MULTIPLIER[tier];
}

class BoxOffice {
  private tickets: Ticket[] = [];
  private nextId = 1;

  constructor(private events: EventInfo[]) {}

  private ticketsFor(eventId: string): Ticket[] {
    return this.tickets.filter((ticket) => ticket.eventId === eventId);
  }

  book(request: BookingRequest): BookingResult {
    const event = findById(this.events, request.eventId);
    if (!event) {
      return { ok: false, reason: "Unknown event" };
    }
    if (this.ticketsFor(event.id).length >= event.capacity) {
      return { ok: false, reason: "Sold out" };
    }
    const ticket: Ticket = {
      id: this.nextId,
      eventId: event.id,
      holder: request.holder,
      tier: request.tier,
      price: ticketPrice(event, request.tier),
    };
    this.nextId += 1;
    this.tickets.push(ticket);
    return { ok: true, ticket };
  }

  cancel(ticketId: number): boolean {
    const before = this.tickets.length;
    this.tickets = this.tickets.filter((ticket) => ticket.id !== ticketId);
    return this.tickets.length < before;
  }

  report(): string {
    const lines: string[] = [];
    let total = 0;
    for (const event of this.events) {
      const sold = this.ticketsFor(event.id);
      const revenue = sold.reduce((sum, ticket) => sum + ticket.price, 0);
      total += revenue;
      lines.push(`${event.name} (${event.category}): ${sold.length}/${event.capacity} sold, $${revenue.toFixed(2)}`);
    }
    lines.push(`Total revenue: $${total.toFixed(2)}`);
    return lines.join("\n");
  }
}

function bookingMessage(result: BookingResult): string {
  if (result.ok) {
    return `Booked #${result.ticket.id} for ${result.ticket.holder}: $${result.ticket.price.toFixed(2)}`;
  }
  return `Booking failed: ${result.reason}`;
}

// ---- Don't change the program below ----
const events: EventInfo[] = [
  { id: "rock-night", name: "Rock Night", category: Category.Concert, basePrice: 40, capacity: 3 },
  { id: "derby", name: "City Derby", category: Category.Sports, basePrice: 25, capacity: 2 },
  { id: "hamlet", name: "Hamlet", category: Category.Theater, basePrice: 30, capacity: 100 },
];

const office = new BoxOffice(events);
const requests: BookingRequest[] = [
  { eventId: "rock-night", holder: "Ana", tier: "vip" },
  { eventId: "derby", holder: "Ben", tier: "standard" },
  { eventId: "derby", holder: "Cleo", tier: "vip" },
  { eventId: "derby", holder: "Dev", tier: "standard" },
  { eventId: "opera", holder: "Eli", tier: "standard" },
];

for (const request of requests) {
  console.log(bookingMessage(office.book(request)));
}

console.log(`Cancelled #2: ${office.cancel(2)}`);
console.log(`Cancelled #2 again: ${office.cancel(2)}`);
console.log(bookingMessage(office.book({ eventId: "derby", holder: "Dev", tier: "standard" })));
console.log(office.report());
=== tests
output | Prints the bookings, cancellations and report | Booked #1 for Ana: $60.00\nBooked #2 for Ben: $25.00\nBooked #3 for Cleo: $37.50\nBooking failed: Sold out\nBooking failed: Unknown event\nCancelled #2: true\nCancelled #2 again: false\nBooked #4 for Dev: $25.00\nRock Night (CONCERT): 1/3 sold, $60.00\nCity Derby (SPORTS): 2/2 sold, $62.50\nHamlet (THEATER): 0/100 sold, $0.00\nTotal revenue: $122.50
expr | ticketPrice charges basePrice for standard and 1.5x for VIP | (() => { const e = { id: "x", name: "X", category: Category.Sports, basePrice: 12, capacity: 5 }; return ticketPrice(e, "standard") === 12 && ticketPrice(e, "vip") === 18; })()
expr | findById finds an item by id, or returns undefined | (() => { const items = [{ id: "a", n: 1 }, { id: "b", n: 2 }]; return findById(items, "b").n === 2 && findById(items, "zzz") === undefined; })()
expr | book creates priced tickets with ids counting up from 1 | (() => { const o = new BoxOffice([{ id: "gig", name: "Gig", category: Category.Concert, basePrice: 10, capacity: 5 }]); const a = o.book({ eventId: "gig", holder: "Kim", tier: "standard" }); const b = o.book({ eventId: "gig", holder: "Lou", tier: "vip" }); return a.ok && b.ok && a.ticket.id === 1 && b.ticket.id === 2 && b.ticket.holder === "Lou" && b.ticket.eventId === "gig" && b.ticket.price === 15; })()
expr | book refuses sold-out and unknown events | (() => { const o = new BoxOffice([{ id: "tiny", name: "Tiny", category: Category.Theater, basePrice: 5, capacity: 1 }]); o.book({ eventId: "tiny", holder: "A", tier: "standard" }); const full = o.book({ eventId: "tiny", holder: "B", tier: "standard" }); const missing = o.book({ eventId: "nope", holder: "C", tier: "vip" }); return !full.ok && full.reason === "Sold out" && !missing.ok && missing.reason === "Unknown event"; })()
expr | cancel frees a seat, returns false for unknown tickets, and ids are never reused | (() => { const o = new BoxOffice([{ id: "tiny", name: "Tiny", category: Category.Theater, basePrice: 5, capacity: 1 }]); o.book({ eventId: "tiny", holder: "A", tier: "standard" }); const ok = o.cancel(1); const again = o.cancel(1); const r = o.book({ eventId: "tiny", holder: "B", tier: "standard" }); return ok === true && again === false && r.ok && r.ticket.id === 2; })()
expr | report lists every event and the total revenue | (() => { const o = new BoxOffice([{ id: "m", name: "Final", category: Category.Sports, basePrice: 8, capacity: 10 }, { id: "p", name: "Play", category: Category.Theater, basePrice: 20, capacity: 4 }]); o.book({ eventId: "m", holder: "A", tier: "vip" }); o.book({ eventId: "m", holder: "B", tier: "standard" }); return o.report() === "Final (SPORTS): 2/10 sold, $20.00\nPlay (THEATER): 0/4 sold, $0.00\nTotal revenue: $20.00"; })()
expr | bookingMessage describes successes and failures | bookingMessage({ ok: true, ticket: { id: 7, eventId: "x", holder: "Zoe", tier: "vip", price: 9.5 } }) === "Booked #7 for Zoe: $9.50" && bookingMessage({ ok: false, reason: "Sold out" }) === "Booking failed: Sold out"
typeerror | Ticket tiers are only "standard" or "vip" | ticketPrice(events[0], "gold");
typeerror | An event's category must be a Category enum value | const badEvent: EventInfo = { id: "x", name: "X", category: "CONCERT", basePrice: 1, capacity: 1 };
typeerror | An event's id is readonly | events[0].id = "changed";
typeerror | The ticket list is private to the box office | office.tickets = [];
typeerror | A booking result must be checked before reading its ticket | console.log(office.book({ eventId: "hamlet", holder: "Zed", tier: "standard" }).ticket.id);
typeerror | A booking request can't set its own price | office.book({ eventId: "hamlet", holder: "Zed", tier: "vip", price: 0 });
