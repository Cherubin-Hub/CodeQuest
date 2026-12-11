---
title: undefined and null
kind: theory_practice
---
=== theory
Sometimes a variable has no real value yet. JavaScript has two special values for "nothing":

| Value | Meaning | Who sets it? |
|-------|---------|--------------|
| `undefined` | "no value was given yet" | JavaScript, automatically |
| `null` | "intentionally empty" | You, on purpose |

```js
let nextQuest;               // declared, but never assigned
console.log(nextQuest);      // undefined

let equippedWeapon = null;   // we chose: nothing equipped
console.log(equippedWeapon); // null

equippedWeapon = "Sword";    // later we pick one up
console.log(equippedWeapon); // Sword
```

An easy way to remember it: `undefined` means *"not set yet"*, while `null` means *"I checked, and there's nothing here"*.
=== task
1. Declare a variable `secretLevel` with `let` but **don't** give it a value.
2. Create a variable `currentPet` with `let` and set it to `null` on purpose (the player has no pet yet).
3. Print both on one line.
4. Then set `currentPet` to `"Dragon"` and print it on a new line.

Expected output:
```
undefined null
Dragon
```
=== hint
`let secretLevel;` creates a variable whose value is `undefined`.
=== starter
// Your code here

=== solution
let secretLevel;
let currentPet = null;
console.log(secretLevel, currentPet);
currentPet = "Dragon";
console.log(currentPet);
=== tests
expr | secretLevel is undefined | secretLevel === undefined
code | currentPet starts as null | /currentPet\s*=\s*null/
expr | currentPet ends as "Dragon" | currentPet === 'Dragon'
output | Prints undefined null, then Dragon | undefined null\nDragon
=== quiz
? What does this print?
```js
let nextQuest;
console.log(nextQuest);
```
- `null`
+ `undefined`
- An error
> A variable that's declared but never assigned holds `undefined` automatically.

? Which value means "intentionally empty", set by you on purpose?
+ `null`
- `undefined`
- `0`
> You assign `null` yourself to say "there's nothing here, on purpose".

? What does this print?
```js
let pet = null;
pet = "Cat";
console.log(pet);
```
- `null`
- `null Cat`
+ `Cat`
> `null` was only the starting value. Reassigning `pet` replaces it with `"Cat"`.

? What does this print?
```js
let a;
let b = null;
console.log(a, b);
```
- `null null`
+ `undefined null`
- `undefined undefined`
> `a` was never given a value, so it's `undefined`. `b` was set to `null` on purpose.
