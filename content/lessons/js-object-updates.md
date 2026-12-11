---
title: Update One Named Property
kind: theory_practice
---
=== theory
Object properties are writable unless restricted. `item.stock = 4` changes one field on the same object. This differs from copying: every reference to that object sees the change. Mutation can be appropriate when an API explicitly owns the record, but a reusable helper should state whether it mutates or returns a new value.
=== task
Write renamePlayer(player,name) returning a new record with its name changed. Preserve every other property and leave player unchanged.
=== hint
Spread the original before writing the replacement name.
=== starter
function renamePlayer(player,name){}
=== solution
function renamePlayer(player, name) {
    return { ...player, name };
}
=== tests
expr | Returns a changed copy | (()=>{const p={name:"A",xp:4},q=renamePlayer(p,"B");return q!==p&&q.name==="B"&&q.xp===4&&p.name==="A";})()

=== quiz
? What does this print?
```js
const a = { stock: 1 };
const b = a;
b.stock = 4;
console.log(a.stock);
```
- `1`
+ `4`
- `undefined`
> `a` and `b` refer to the same object, so the change is visible through both.

? What does this print?
```js
const p = { name: "A", xp: 4 };
const q = { ...p, name: "B" };
console.log(p.name, q.xp);
```
+ `A 4`
- `B 4`
- `A undefined`
> The spread copies every property into a new object, then `name` is overwritten only in the copy.

? What is `{ name: "B", ...p }.name` when `p.name` is `"A"`?
- `"B"`
+ `"A"`
- `undefined`
> Later properties win. Here the spread comes last, so it overwrites `name` back to `"A"`.

? Is `item.stock = 2;` allowed when `item` was declared with `const`?
+ Yes, `const` only stops reassigning the variable itself
- No, `const` objects can't change
- Only if `stock` already exists
> You can change an object's properties; you just can't do `item = somethingElse`.
