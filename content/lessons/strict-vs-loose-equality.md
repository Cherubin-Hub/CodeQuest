---
title: Strict vs Loose Equality
kind: theory_practice
---
=== theory
JavaScript has two ways to check equality:

| Operator | Name | Compares types? |
|----------|------|-----------------|
| `===` / `!==` | strict | yes: value **and** type must match |
| `==` / `!=` | loose | no: converts types first, then compares |

```js
console.log(7 === "7");  // false (number vs string)
console.log(7 == "7");   // true  ("7" quietly becomes 7)

console.log(0 == "");    // true  😱
console.log(0 === "");   // false
console.log(7 !== "7");  // true
```

Loose equality tries to be helpful by converting values behind your back, and that leads to surprises like `0 == ""` being `true`. Those hidden conversions are a classic source of bugs.

**Rule of thumb:** always use `===` and `!==`. Your comparisons will mean exactly what they say.
=== task
A player typed their level into a form, so it arrived as the string `"10"`, while `requiredLevel` is the number `10`.

Create:

- `looseMatch` → compare `typedLevel` and `requiredLevel` with `==`
- `strictMatch` → compare them with `===`
- `isDifferent` → compare them with `!==`

Print all three on one line. Expected output: `true false true`
=== hint
`const strictMatch = typedLevel === requiredLevel;`
=== starter
const typedLevel = "10";
const requiredLevel = 10;
// Your code here

=== solution
const typedLevel = "10";
const requiredLevel = 10;
const looseMatch = typedLevel == requiredLevel;
const strictMatch = typedLevel === requiredLevel;
const isDifferent = typedLevel !== requiredLevel;
console.log(looseMatch, strictMatch, isDifferent);
=== tests
code | Uses === | /===/
code | Uses !== | /!==/
expr | looseMatch is true | looseMatch === true
expr | strictMatch is false | strictMatch === false
expr | isDifferent is true | isDifferent === true
output | Prints true false true | true false true
=== quiz
? What does `7 === "7"` evaluate to?
- `true`
+ `false`
> `===` checks value **and** type. A number and a string are different types.

? What does `7 == "7"` evaluate to?
+ `true`
- `false`
> `==` converts `"7"` to the number 7 first, then compares.

? What does this print?
```js
console.log(0 == "", 0 === "");
```
- `false false`
- `true true`
+ `true false`
> Loose `==` converts `""` to `0`, so they match. Strict `===` sees a number and a string.

? What does `7 !== "7"` evaluate to?
- `false`
+ `true`
> Strict "not equal": the types differ, so they are not equal.

? Which operator should you use by default to compare values?
- `==`
- `=`
+ `===`
> `===` compares exactly what you wrote, without hidden conversions.
