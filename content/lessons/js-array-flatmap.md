---
title: Transform One Item into Many
kind: theory_practice
---
=== theory
map returns one result per input. flatMap also flattens one level, so a callback can produce zero, one, or several output items. This is useful for expanding grouped records or discarding entries during transformation. It does not recursively flatten arbitrary depth. Preserve the original data when building a view.
=== task
Write expandOrders(orders) returning a flat array of {orderId,item} records for every item string in each {id,items} order. Keep order and item order.
=== hint
Use flatMap on orders and map on each order’s items.
=== starter
function expandOrders(orders){}
=== solution
function expandOrders(orders) {
    return orders.flatMap(order => order.items.map(item => ({ orderId: order.id, item })));
}
=== tests
expr | Expands grouped records in order | JSON.stringify(expandOrders([{id:1,items:["a","b"]},{id:2,items:[]},{id:3,items:["c"]}]))==='[{"orderId":1,"item":"a"},{"orderId":1,"item":"b"},{"orderId":3,"item":"c"}]'

=== quiz
? What does `[[1, 2], [3]].flatMap(x => x)` return?
- `[ [ 1, 2 ], [ 3 ] ]`
+ `[ 1, 2, 3 ]`
- `[ 1, 2 ]`
> `flatMap` maps, then flattens one level.

? What does `[1, 2, 3].flatMap(n => n % 2 ? [n] : [])` return?
- `[ [ 1 ], [], [ 3 ] ]`
+ `[ 1, 3 ]`
- `[ 2 ]`
> Returning `[]` drops an item and `[n]` keeps it, so the callback can produce zero or one result.

? What does `[[1, [2]]].flatMap(x => x)` return?
- `[ 1, 2 ]`
+ `[ 1, [ 2 ] ]`
- `[ [ 1, [ 2 ] ] ]`
> `flatMap` flattens only one level, not arbitrary depth.

? What is the difference between `map` and `flatMap` with `o => o.items`?
+ `map` gives an array of arrays; `flatMap` gives one flat array of items
- They give the same result
- `flatMap` sorts the items
> `map` keeps one result per order; `flatMap` spreads each returned array into the output.
