---
title: Tip Calculator Modules
kind: mastery
---
=== theory
🧾 **Restaurant receipts!** Split a tip calculator into modules: a formatter, pure tip math, and a small shared counter of issued receipts. The entry module wires them together.
=== task
Create four files:

- `money.js` **default-exports** `formatCents(cents)`, returning dollars with two decimals and a leading `$` (`2000` → `$20.00`).
- `tips.js` **named-exports** `tipCents(cents, percent)`, returning `Math.round(cents * percent / 100)`. Keep it pure.
- `history.js` keeps a module-local count starting at `0` and named-exports `record()` (adds one) and `count()` (returns it).
- `index.js` imports them and exports:
  - `receipt(cents, percent)` that calls `record()` and returns `Bill <bill> + tip <tip> = <total>`, e.g. `receipt(2000, 15)` → `Bill $20.00 + tip $3.00 = $23.00`.
  - `receiptsIssued()` returning the count from `history.js`.
=== hint
A default export is imported without braces; named exports need braces. Only `history.js` should hold the count, so every import shares it.
=== starter
==> money.js <==
// Default-export formatCents.
==> tips.js <==
// Export tipCents.
==> history.js <==
// Count issued receipts.
==> index.js <==
// Import the modules and export receipt and receiptsIssued.
=== setup
{"runtime":"modules"}
=== solution
==> money.js <==
export default function formatCents(cents) {
    return "$" + (cents / 100).toFixed(2);
}
==> tips.js <==
export function tipCents(cents, percent) {
    return Math.round(cents * percent / 100);
}
==> history.js <==
let issued = 0;
export function record() {
    issued++;
}
export function count() {
    return issued;
}
==> index.js <==
import formatCents from "./money.js";
import { tipCents } from "./tips.js";
import { record, count } from "./history.js";

export function receipt(cents, percent) {
    const tip = tipCents(cents, percent);
    record();
    return `Bill ${formatCents(cents)} + tip ${formatCents(tip)} = ${formatCents(cents + tip)}`;
}

export function receiptsIssued() {
    return count();
}
=== tests
expr | Formats a full receipt | entry.receipt(2000,15)==="Bill $20.00 + tip $3.00 = $23.00"
expr | Rounds the tip and handles zero | entry.receipt(1999,10)==="Bill $19.99 + tip $2.00 = $21.99"&&entry.receipt(0,20)==="Bill $0.00 + tip $0.00 = $0.00"
expr | Counts receipts in shared module state | (()=>{const before=entry.receiptsIssued();entry.receipt(500,10);entry.receipt(500,10);return entry.receiptsIssued()===before+2;})()
code | money.js uses a default export | /export\s+default\s+function\s+formatCents/
code | index.js imports the named tip function | /import\s*\{[^}]*tipCents[^}]*\}\s*from\s*["']\.\/tips(\.js)?["']/
