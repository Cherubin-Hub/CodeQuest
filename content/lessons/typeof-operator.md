---
title: The typeof Operator
kind: theory_practice
---
=== theory
Sometimes you need to know **what kind of value** you're holding. Is `"99"` a number or text? The `typeof` operator tells you. It always returns a **string** with the type's name:

```js
console.log(typeof 99);      // number
console.log(typeof "99");    // string
console.log(typeof false);   // boolean
let loot;
console.log(typeof loot);    // undefined
console.log(typeof null);    // object  (a famous old JS quirk!)
```

| Value         | `typeof` result |
|---------------|-----------------|
| `42`, `3.5`   | `"number"`      |
| `"hi"`, `""`  | `"string"`      |
| `true`        | `"boolean"`     |
| no value yet  | `"undefined"`   |
| `null`        | `"object"`      |

Because the result is a string, you can compare it: `typeof score === "number"` is a handy safety check before doing math. You can also compare two types: `typeof a === typeof b`.
=== task
Four values are already declared. Print the `typeof` of each one on its own line, in this order: `score`, `tag`, `isOnline`, `nickname`.

Then create a variable `sameType` that is `true` if `score` and `tag` have the same type (compare their `typeof` results with `===`), and print it.

Expected output:

```
number
string
boolean
undefined
false
```
=== hint
`const sameType = typeof score === typeof tag;`
=== starter
const score = 99;
const tag = "99";
const isOnline = true;
let nickname;
// Your code here

=== solution
const score = 99;
const tag = "99";
const isOnline = true;
let nickname;
console.log(typeof score);
console.log(typeof tag);
console.log(typeof isOnline);
console.log(typeof nickname);
const sameType = typeof score === typeof tag;
console.log(sameType);
=== tests
code | Uses typeof | /typeof/
expr | sameType is false | sameType === false
code | sameType compares two typeof results | /sameType\s*=\s*typeof[\s\S]*===\s*typeof/
output | Prints the four types and false | number\nstring\nboolean\nundefined\nfalse
=== quiz
? What does this print?
```js
console.log(typeof "99");
```
- `number`
+ `string`
- `99`
> The quotes make `"99"` a string, even though it looks like a number.

? What does this print?
```js
let loot;
console.log(typeof loot);
```
- `null`
+ `undefined`
- `object`
> A variable with no value yet is `undefined`, and so is its type.

? What does `typeof null` give?
- `"null"`
- `"undefined"`
+ `"object"`
> It's a famous old JavaScript quirk: `typeof null` is `"object"`.

? What type of value does `typeof` itself return?
+ Always a string, like `"number"`
- A boolean
- The value itself
> That's why you can compare it: `typeof score === "number"`.

? What does this print?
```js
const a = 5;
const b = "5";
console.log(typeof a === typeof b);
```
- `true`
+ `false`
- `number`
> `typeof a` is `"number"` and `typeof b` is `"string"`, which aren't equal.
