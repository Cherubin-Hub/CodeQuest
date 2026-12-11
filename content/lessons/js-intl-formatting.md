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

=== quiz
? What does this return?
```js
new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(5)
```
- `"5 USD"`
- `"$5"`
+ `"$5.00"`
> The USD currency format shows two fraction digits.

? Why store money as integer cents, like `1999`?
+ Decimals such as `0.1 + 0.2` are not exact in JavaScript, while whole numbers are
- `Intl.NumberFormat` only accepts integers
- Cents take less memory
> `0.1 + 0.2` is `0.30000000000000004`. Keep exact cents and divide by 100 only for display.

? Why not store the display string `"$1,234.50"` and do math on it?
- Strings are slower than numbers
+ Separators and symbols vary by locale, so display text is not a reliable data format
- `Intl` strings can't be printed
> In `de-DE` the same amount looks like `1.234,50 €`. Format only at the interface.

? Why pass an explicit locale such as `"en-US"`?
- It's required, or `format` throws
+ It makes the output the same on every machine, so tests are reproducible
- It converts the currency
> Without one, the runtime's default locale decides, which can differ between machines.
