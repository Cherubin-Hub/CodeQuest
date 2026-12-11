---
title: Strings
kind: theory_practice
---
=== theory
A **string** is a piece of text. You can join strings together with `+` (this is called *concatenation*):

```js
const first = "Ada";
const last = "Lovelace";
console.log(first + " " + last); // Ada Lovelace
```

A cleaner way is a **template literal** — wrap the text in backticks and put variables inside `${ }`:

```js
console.log(`Hello, ${first}!`); // Hello, Ada!
```

Strings also have a `.length`:

```js
console.log("code".length); // 4
```
=== task
A variable `hero` is given. Using a **template literal**, print:

```
Welcome, Nova! Your name has 4 letters.
```

Use `hero` and `hero.length` — don't type `Nova` or `4` yourself.
=== hint
Start with a backtick, then `Welcome, ${hero}! Your name has ${hero.length} letters.` and close with a backtick.
=== starter
const hero = "Nova";
// Print the welcome message

=== solution
const hero = "Nova";
console.log(`Welcome, ${hero}! Your name has ${hero.length} letters.`);
=== tests
output | Prints the welcome message | Welcome, Nova! Your name has 4 letters.
code | Uses a template literal with hero | /`[^`]*\$\{\s*hero/
code | Uses hero.length | /hero\.length/
=== quiz
? What does this print?
```js
const name = "Ada";
console.log("Hi " + name + "!");
```
- `Hi name!`
+ `Hi Ada!`
- `HiAda!`
> `+` glues strings together. The space is inside `"Hi "`, so it appears in the result.

? `name` holds `"Kai"`. Which line prints `Hello, Kai!`?
- `console.log("Hello, ${name}!");`
- `console.log('Hello, ${name}!');`
+ ``console.log(`Hello, ${name}!`);``
> `${ }` only works inside backticks. In normal quotes it's printed literally as `${name}`.

? What does `"code".length` evaluate to?
- `3`
+ `4`
- `"code"`
> `.length` counts the characters: c, o, d, e.

? What does this print?
```js
console.log("Hi Nova".length);
```
- `6`
+ `7`
- `2`
> Spaces count as characters too: 2 letters + 1 space + 4 letters = 7.

? What does this print?
```js
const a = "Super";
const b = "Hero";
console.log(a + b);
```
+ `SuperHero`
- `Super Hero`
- `a + b`
> `+` joins strings exactly as they are. No space is added unless you add one.
