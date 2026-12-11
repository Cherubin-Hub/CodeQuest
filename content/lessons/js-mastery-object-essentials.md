---
title: Order Summary from API Data
kind: mastery
---
=== theory
📦 **Orders are arriving from an online shop's API.** Some orders have no customer details, some have no address, and the support team wants to fix quantities without breaking the original data.

Use destructuring, safe optional reads and careful copies to handle them.
=== task
Each order looks like `{ id, customer: { name, address: { city } }, items: [{ name, qty }] }`, but `customer`, `address`, `city` and `items` may be missing.

Write two functions:

- `summarizeOrder(order)` — return `"#<id> for <name> in <city>: <first item> +<n> more"`. Use `"Guest"` for a missing name, `"Unknown"` for a missing city, `"nothing"` when there are no items, and `n` is the number of items after the first. Use destructuring to get the first item and the rest.
- `updateQty(order, index, qty)` — return a new order whose item at `index` has the new `qty`. Copy the order, the `items` array and the changed item; leave the input untouched.

Then print:

```js
const order = { id: 7, customer: { name: "Ana", address: { city: "Cebu" } }, items: [{ name: "tea", qty: 1 }, { name: "mug", qty: 2 }, { name: "spoon", qty: 4 }] };
console.log(summarizeOrder(order));
console.log(summarizeOrder({ id: 8 }));
```

Expected output:

```
#7 for Ana in Cebu: tea +2 more
#8 for Guest in Unknown: nothing +0 more
```
=== hint
`const [first, ...rest] = items;` with an `items = []` default handles empty orders. Chain `?.` for every optional branch and `??` for the fallbacks. For the update, spread the order, map the items and spread only the changed one.
=== starter
function summarizeOrder(order) {
  // Your code here
}

function updateQty(order, index, qty) {
  // Your code here
}

const order = { id: 7, customer: { name: "Ana", address: { city: "Cebu" } }, items: [{ name: "tea", qty: 1 }, { name: "mug", qty: 2 }, { name: "spoon", qty: 4 }] };
console.log(summarizeOrder(order));
console.log(summarizeOrder({ id: 8 }));
=== solution
function summarizeOrder(order) {
    const { id, customer, items = [] } = order;
    const [first, ...rest] = items;
    const name = customer?.name ?? "Guest";
    const city = customer?.address?.city ?? "Unknown";
    return `#${id} for ${name} in ${city}: ${first?.name ?? "nothing"} +${rest.length} more`;
}

function updateQty(order, index, qty) {
    return { ...order, items: order.items.map((item, i) => i === index ? { ...item, qty } : item) };
}

const order = { id: 7, customer: { name: "Ana", address: { city: "Cebu" } }, items: [{ name: "tea", qty: 1 }, { name: "mug", qty: 2 }, { name: "spoon", qty: 4 }] };
console.log(summarizeOrder(order));
console.log(summarizeOrder({ id: 8 }));
=== tests
output | Prints both summaries | #7 for Ana in Cebu: tea +2 more\n#8 for Guest in Unknown: nothing +0 more
expr | Handles a missing address | summarizeOrder({id:1,customer:{name:"Bo"},items:[{name:"pen",qty:1}]})==="#1 for Bo in Unknown: pen +0 more"
expr | Handles a null customer and empty items | summarizeOrder({id:2,customer:null,items:[]})==="#2 for Guest in Unknown: nothing +0 more"
expr | Keeps an empty city string | summarizeOrder({id:3,customer:{name:"Cy",address:{city:""}},items:[{name:"a"},{name:"b"}]})==="#3 for Cy in : a +1 more"
expr | Updates only the requested item | (()=>{const o={id:1,items:[{name:"a",qty:1},{name:"b",qty:2}]};const u=updateQty(o,1,5);return u.items[1].qty===5&&u.items[1].name==="b"&&u.items[0].qty===1&&u.id===1;})()
expr | Leaves the original order untouched | (()=>{const o={id:1,items:[{name:"a",qty:1},{name:"b",qty:2}]};const u=updateQty(o,0,9);return u!==o&&u.items!==o.items&&u.items[0]!==o.items[0]&&o.items[0].qty===1;})()
code | Uses array destructuring with rest | /\[\s*\w+\s*,\s*\.\.\.\w+\s*\]\s*=/
