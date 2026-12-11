---
title: Player Profile Card
kind: mastery
---
=== theory
Time to put everything from this chapter together! 🏆

You'll combine `const`, `let`, strings, numbers, booleans and template literals to build a small **player profile card**.

No new theory here — just you and the code.
=== task
Create these variables:

- `username` → `"pixel_dev"` (should never change)
- `xp` → `120`
- `isPro` → `false`

Then **increase `xp` by 30** and print exactly:

```
Player: pixel_dev
XP: 150
Pro member: false
```

Use template literals for all three lines.
=== hint
`xp` must be declared with `let` because it changes: `xp = xp + 30;`
=== starter
// Build the profile card

=== solution
const username = "pixel_dev";
let xp = 120;
const isPro = false;
xp = xp + 30;
console.log(`Player: ${username}`);
console.log(`XP: ${xp}`);
console.log(`Pro member: ${isPro}`);
=== tests
code | username is a const | /const\s+username\s*=/
code | xp is declared with let | /let\s+xp\s*=\s*120/
expr | xp ends at 150 | xp === 150
expr | isPro is false | isPro === false
output | Prints the profile card | Player: pixel_dev\nXP: 150\nPro member: false
