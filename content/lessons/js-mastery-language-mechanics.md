---
title: Exact Money Ledger
kind: mastery
---
=== theory
💰 A payments dashboard must total amounts that can exceed `Number.MAX_SAFE_INTEGER` cents, reject duplicate entry IDs, and let reports loop over the entries. Combine strict text parsing, BigInt arithmetic, identity rules, and the iterable protocol.
=== task
1. Write `parseAmount(text)` returning the amount as **BigInt cents** for text like `"12"`, `"12.5"` or `"12.34"` (digits, optional `.` and 1–2 digits; no sign, spaces or exponent). Return `null` for anything else, including non-strings. Never convert through `Number` or `parseFloat`.
2. Write `formatCents(cents)` turning nonnegative BigInt cents into text with exactly two decimals (`1250n` → `"12.50"`).
3. Write `createLedger()` returning an object with:
   - `add(id, text)`: stores the entry and returns `true`; returns `false` without storing when the amount is invalid or an entry with the same `id` (compared with `===`) already exists.
   - `total()`: the formatted sum of all entries (`"0.00"` when empty).
   - `[Symbol.iterator]`: yields `[id, formattedAmount]` pairs in insertion order, with a fresh iterator for every loop.

The starter prints:

```
true true false false
9007199254740993.30
a 9007199254740993.10
b 0.20
2
```
=== hint
Split on `"."`, pad the fraction to two digits, then `BigInt(whole) * 100n + BigInt(fraction)`. A `Map` keyed by id already compares keys by identity and keeps insertion order.
=== starter
function parseAmount(text) {
  // Your code here
}

function formatCents(cents) {
  // Your code here
}

function createLedger() {
  // Your code here
}

const ledger = createLedger();
console.log(ledger.add("a", "9007199254740993.10"), ledger.add("b", "0.2"), ledger.add("a", "1"), ledger.add("c", "1.234"));
console.log(ledger.total());
for (const [id, amount] of ledger) console.log(id, amount);
console.log([...ledger].length);
=== solution
function parseAmount(text) {
  if (typeof text !== "string" || !/^[0-9]+([.][0-9]{1,2})?$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

function formatCents(cents) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

function createLedger() {
  const entries = new Map();
  return {
    add(id, text) {
      const cents = parseAmount(text);
      if (cents === null || entries.has(id)) return false;
      entries.set(id, cents);
      return true;
    },
    total() {
      let sum = 0n;
      for (const cents of entries.values()) sum += cents;
      return formatCents(sum);
    },
    *[Symbol.iterator]() {
      for (const [id, cents] of entries) yield [id, formatCents(cents)];
    },
  };
}

const ledger = createLedger();
console.log(ledger.add("a", "9007199254740993.10"), ledger.add("b", "0.2"), ledger.add("a", "1"), ledger.add("c", "1.234"));
console.log(ledger.total());
for (const [id, amount] of ledger) console.log(id, amount);
console.log([...ledger].length);
=== tests
nocode | Does not parse through Number | /Number[(]|parseFloat|parseInt|[*]\s*100[^n]/
output | Prints exact totals and entries | true true false false\n9007199254740993.30\na 9007199254740993.10\nb 0.20\n2
expr | Parses amounts exactly as BigInt cents | parseAmount("0.29")===29n&&parseAmount("12.5")===1250n&&parseAmount("3")===300n&&parseAmount("90071992547409931")===9007199254740993100n
expr | Rejects unsupported syntax | ["-1"," 2","1e2","2.345","1.","",".5"].every(t=>parseAmount(t)===null)&&parseAmount(5)===null
expr | Formats cents with two decimals | formatCents(5n)==="0.05"&&formatCents(1250n)==="12.50"&&formatCents(0n)==="0.00"
expr | Compares ids by identity and totals empty ledgers | (()=>{const l=createLedger(),k={};return l.total()==="0.00"&&l.add(k,"1")&&l.add({},"2")&&!l.add(k,"3")&&l.add(1,"1")&&l.add("1","1")&&l.total()==="5.00";})()
expr | Returns a fresh iterator for each loop | (()=>{const l=createLedger();l.add("x","1.5");l.add("y","2");const a=[...l].map(p=>p.join("=")).join(),b=[...l].map(p=>p.join("=")).join();return a==="x=1.50,y=2.00"&&a===b;})()
