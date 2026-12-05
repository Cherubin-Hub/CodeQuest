---
title: Recap: Assertions and Safety
kind: mastery
---
=== theory
Three tools, three levels of trust:

- `value as Type` says "trust me". It checks nothing at runtime, so use it only when you're sure (like data you just parsed).
- `value!` says "this isn't null or undefined". A real check or `??` is almost always safer.
- `value satisfies Type` checks the shape *and* keeps the precise type. No trust needed.

Let's use each one where it fits on a space shuttle booking desk.
=== task
The types are given. Write:

- `const fares = { mars: 300, titan: 950, europa: 720 } satisfies Record<Planet, number>;`
- `const tickets = raw as Ticket[];`
- `function findTicket(name: string): Ticket | undefined` that finds the ticket whose `passenger` is `name`.
- `function fareFor(name: string): string` that returns `<passenger> to <planet>: <fare> credits`, or `No ticket for <name>` when there is none. Handle the missing ticket with a check, **not** with `!`.

The program should print:
`Zed to titan: 950 credits`
`Ivy to mars: 300 credits`
`No ticket for Bob`
=== hint
Look up the fare with `fares[ticket.planet]`. Because `planet` is a `Planet`, that lookup is always a `number`.
=== starter
type Planet = "mars" | "titan" | "europa";

interface Ticket {
  passenger: string;
  planet: Planet;
}

const raw: unknown = JSON.parse('[{"passenger":"Zed","planet":"titan"},{"passenger":"Ivy","planet":"mars"}]');

// Write fares, tickets, findTicket and fareFor here

console.log(fareFor("Zed"));
console.log(fareFor("Ivy"));
console.log(fareFor("Bob"));
=== solution
type Planet = "mars" | "titan" | "europa";

interface Ticket {
  passenger: string;
  planet: Planet;
}

const raw: unknown = JSON.parse('[{"passenger":"Zed","planet":"titan"},{"passenger":"Ivy","planet":"mars"}]');

const fares = { mars: 300, titan: 950, europa: 720 } satisfies Record<Planet, number>;
const tickets = raw as Ticket[];

function findTicket(name: string): Ticket | undefined {
  return tickets.find((t) => t.passenger === name);
}

function fareFor(name: string): string {
  const ticket = findTicket(name);
  if (ticket === undefined) {
    return `No ticket for ${name}`;
  }
  return `${ticket.passenger} to ${ticket.planet}: ${fares[ticket.planet]} credits`;
}

console.log(fareFor("Zed"));
console.log(fareFor("Ivy"));
console.log(fareFor("Bob"));
=== tests
output | Prints two fares and a missing ticket | Zed to titan: 950 credits\nIvy to mars: 300 credits\nNo ticket for Bob
code | fares uses satisfies | /satisfies\s+Record<\s*Planet\s*,\s*number\s*>/
code | raw is asserted as Ticket[] | /raw\s+as\s+Ticket\[\]/
nocode | No non-null assertion | /[\w)\]]!(?!=)/
typeerror | findTicket needs a name string | findTicket(42);
