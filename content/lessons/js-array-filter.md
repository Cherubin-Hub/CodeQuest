---
title: Select Records with filter
kind: theory_practice
---
=== theory
`filter` creates a new array containing the elements for which a predicate is truthy. `items.filter(item => item.active)` selects active items. It keeps the original element references, so changing a selected object would still change the source object. Selection alone does not require mutation.
=== task
Write `affordable(items, budget)` using `filter` to return records whose `price` is less than or equal to budget. Keep input order and do not mutate records.
=== hint
Return items.filter with a price <= budget predicate. A price exactly at budget must remain.
=== starter
function affordable(items, budget) {
  // Include the exact budget boundary.
}
=== solution
function affordable(items, budget) {
    return items.filter(item => item.price <= budget);
}
=== tests
code | Uses filter to select records | /[.]filter[(]/
expr | Includes the boundary and zero | affordable([{price:0},{price:5},{price:6}],5).length === 2
expr | Keeps order and input | (() => { const a=[{price:4},{price:2}]; const b=affordable(a,4); return b!==a && b[0]===a[0] && a.length===2; })()
expr | Handles no matches | affordable([{price:3}],2).length===0 && affordable([],10).length===0

=== quiz
? What does `[5, 10, 15].filter(p => p <= 10)` return?
- `[ 15 ]`
+ `[ 5, 10 ]`
- `[ 5 ]`
> `filter` keeps items where the predicate is truthy; `10 <= 10` is true, so 10 stays.

? What does this print?
```js
const items = [{ a: 1 }];
const picked = items.filter(() => true);
picked[0].a = 7;
console.log(items[0].a);
```
- `1`
+ `7`
- `undefined`
> `filter` makes a new array, but keeps the same element objects.

? What must the callback passed to `filter` return?
- The item to keep
+ A truthy value to keep the item, falsy to drop it
- A new array
> `filter` uses the callback as a yes/no test; it adds the original item itself.

? In what order does `filter` return the kept items?
+ The original order
- Sorted order
- Reverse order
> `filter` visits items from first to last and keeps their order.
