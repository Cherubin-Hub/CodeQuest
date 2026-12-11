---
title: Separate Display Formatting from Arithmetic
kind: theory_practice
---
=== theory
Intl.NumberFormat formats values using explicit locale and currency rules. Display strings are not a reliable storage or arithmetic format: separators and symbol placement vary by locale. Keep amounts in integer cents, then format only at the interface boundary. An explicit locale makes tests and product requirements reproducible.
=== task
Write formatUSD(cents) using Intl.NumberFormat with locale en-US and currency USD. Inputs are safe integer cents. Return display text, preserving two currency fraction digits.
=== hint
Create a currency formatter and pass cents/100 only for display.
=== starter
function formatUSD(cents){}
=== solution
function formatUSD(cents) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
=== tests
expr | Formats integer cents at the display boundary | formatUSD(125)==="$1.25"&&formatUSD(0)==="$0.00"&&formatUSD(123456)==="$1,234.56"
