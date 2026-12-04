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
