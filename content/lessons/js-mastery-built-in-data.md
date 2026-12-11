---
title: Worldwide Receipt Lines
kind: mastery
---
=== theory
🧾 **Orders from around the world!** A shop receives orders stamped in different time zones, each with several items priced in cents. The receipt printer needs one tidy line per item, dated by the UTC day, with short labels that never cut an emoji in half.

Combine `flatMap`, UTC dates, `Intl.NumberFormat` and code-point-aware strings.
=== task
Each order is `{ at, items: [{ name, cents }] }`, where `at` is an ISO timestamp with a `Z` or numeric offset.

Write `receiptLines(orders)` returning a **flat** array with one string per item, in order:

```
<UTC day YYYY-MM-DD> <label> <price>
```

- The day is the order's **UTC** calendar day.
- The label is the item name cut to at most **8 Unicode code points** (no extra characters added).
- The price is formatted from cents with `Intl.NumberFormat` using locale `en-US` and currency `USD`.
- Orders with no items produce no lines.

Then print:

```js
const orders = [
  { at: "2026-03-02T01:30:00+08:00", items: [{ name: "Green tea", cents: 350 }, { name: "Cookie🍪", cents: 125 }] },
  { at: "2026-03-02T12:00:00Z", items: [] },
  { at: "2026-03-02T23:00:00-03:00", items: [{ name: "Gift box", cents: 123456 }] },
];
for (const line of receiptLines(orders)) console.log(line);
```

Expected output:

```
2026-03-01 Green te $3.50
2026-03-01 Cookie🍪 $1.25
2026-03-03 Gift box $1,234.56
```
=== hint
`flatMap` over the orders and `map` over each order's items. `new Date(at).toISOString().slice(0, 10)` gives the UTC day. Spread the name into code points, keep the first 8 and join them back.
=== starter
function receiptLines(orders) {
  // Your code here
}

const orders = [
  { at: "2026-03-02T01:30:00+08:00", items: [{ name: "Green tea", cents: 350 }, { name: "Cookie🍪", cents: 125 }] },
  { at: "2026-03-02T12:00:00Z", items: [] },
  { at: "2026-03-02T23:00:00-03:00", items: [{ name: "Gift box", cents: 123456 }] },
];
for (const line of receiptLines(orders)) console.log(line);
=== solution
function receiptLines(orders) {
    const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
    return orders.flatMap(order => {
        const day = new Date(order.at).toISOString().slice(0, 10);
        return order.items.map(item => {
            const label = [...item.name].slice(0, 8).join("");
            return `${day} ${label} ${money.format(item.cents / 100)}`;
        });
    });
}

const orders = [
  { at: "2026-03-02T01:30:00+08:00", items: [{ name: "Green tea", cents: 350 }, { name: "Cookie🍪", cents: 125 }] },
  { at: "2026-03-02T12:00:00Z", items: [] },
  { at: "2026-03-02T23:00:00-03:00", items: [{ name: "Gift box", cents: 123456 }] },
];
for (const line of receiptLines(orders)) console.log(line);
=== tests
output | Prints the receipt lines | 2026-03-01 Green te $3.50\n2026-03-01 Cookie🍪 $1.25\n2026-03-03 Gift box $1,234.56
expr | Returns a flat array of strings | (()=>{const r=receiptLines([{at:"2026-01-01T00:00:00Z",items:[{name:"a",cents:1},{name:"b",cents:2}]}]);return Array.isArray(r)&&r.length===2&&r[1]==="2026-01-01 b $0.02";})()
expr | Handles empty input and empty orders | receiptLines([]).length===0&&receiptLines([{at:"2026-01-01T00:00:00Z",items:[]}]).length===0
expr | Uses the UTC day across offsets | receiptLines([{at:"2026-12-31T22:00:00-05:00",items:[{name:"Hat",cents:0}]}])[0]==="2027-01-01 Hat $0.00"
expr | Cuts labels by code points | receiptLines([{at:"2026-05-05T10:00:00Z",items:[{name:"😀😀😀😀😀😀😀😀😀😀",cents:100}]}])[0]==="2026-05-05 😀😀😀😀😀😀😀😀 $1.00"
expr | Keeps short names whole | receiptLines([{at:"2026-05-05T10:00:00Z",items:[{name:"Tea",cents:99}]}])[0]==="2026-05-05 Tea $0.99"
code | Uses flatMap and Intl.NumberFormat | /\.flatMap\([\s\S]*Intl\.NumberFormat|Intl\.NumberFormat[\s\S]*\.flatMap\(/
