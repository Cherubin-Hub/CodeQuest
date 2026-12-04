---
title: Adding & Removing Items
kind: theory_practice
---
=== theory
Four built-in methods add or remove items at the **ends** of an array:

| Method | What it does | Returns |
|---|---|---|
| `push(x)` | adds `x` to the end | the new length |
| `pop()` | removes the last item | the removed item |
| `unshift(x)` | adds `x` to the start | the new length |
| `shift()` | removes the first item | the removed item |

```js
const stack = ["pancake", "waffle"];
const size = stack.push("crepe"); // pancake, waffle, crepe
console.log(size);                // 3
const eaten = stack.pop();        // removes "crepe"
console.log(eaten);               // crepe
stack.unshift("toast");           // toast, pancake, waffle
const first = stack.shift();      // removes "toast"
console.log(first, stack.length); // toast 2
```

Saving the return value is handy when you need to know *what* was removed.
=== task
Starting from the `party` array, do these steps **in order**:

1. Remove the last member with `pop()` and store it in `leftEnd`.
2. Add `"Archer"` to the end with `push()` and store the returned value in `newLength`.
3. Remove the first member with `shift()` and store it in `leftStart`.
4. Add `"Healer"` to the start with `unshift()`.

Then print `` `${leftEnd} and ${leftStart} left` ``, then `newLength`, then `party`.

Expected output:

```
Bard and Knight left
3
[ 'Healer', 'Mage', 'Archer' ]
```
=== hint
`const leftEnd = party.pop();` and `const newLength = party.push("Archer");`
=== starter
const party = ["Knight", "Mage", "Bard"];

// 1. pop into leftEnd

// 2. push "Archer", store the result in newLength

// 3. shift into leftStart

// 4. unshift "Healer"

// Print the results

=== solution
const party = ["Knight", "Mage", "Bard"];

const leftEnd = party.pop();
const newLength = party.push("Archer");
const leftStart = party.shift();
party.unshift("Healer");

console.log(`${leftEnd} and ${leftStart} left`);
console.log(newLength);
console.log(party);
=== tests
code | Uses push, pop, shift and unshift | /^(?=[\s\S]*\.push\()(?=[\s\S]*\.pop\()(?=[\s\S]*\.shift\()(?=[\s\S]*\.unshift\()/
expr | Stores the removed members | leftEnd === 'Bard' && leftStart === 'Knight'
expr | newLength holds push's return value | newLength === 3
expr | party ends as Healer, Mage, Archer | party.join(',') === 'Healer,Mage,Archer'
output | Prints all three lines | Bard and Knight left\n3\n[ 'Healer', 'Mage', 'Archer' ]
