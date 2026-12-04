---
title: Recap: Username Validation
kind: mastery
---
=== theory
Functions package code you can reuse. Declare them with `function name() {}` or store them in a variable as a function expression or arrow function. **Parameters** bring values in, `return` sends a result out, and **default parameters** fill gaps. Variables declared inside a function or block stay in that **scope**.

A function that returns `true` or `false` is perfect for checking rules!
=== task
Write a function `isValidUsername(name)` that returns `true` only if **all** these rules pass, otherwise `false`:

- the name is at least `3` characters long
- the name is at most `12` characters long
- the name is not `admin` in any capitalization (use `toLowerCase()`)

Then print the result for each test name in this format: `<name>: <result>`

```
Zo: false
PixelKnight: true
ADMIN: false
CaptainCodeQuester: false
Mia: true
```
=== hint
Check each rule with `if` and `return false;` early, then `return true;` at the end. `name.toLowerCase() === "admin"` catches every capitalization.
=== starter
// Your code here: function isValidUsername(name)

// Print the results for: "Zo", "PixelKnight", "ADMIN", "CaptainCodeQuester", "Mia"

=== solution
function isValidUsername(name) {
  if (name.length < 3) {
    return false;
  }
  if (name.length > 12) {
    return false;
  }
  if (name.toLowerCase() === "admin") {
    return false;
  }
  return true;
}

console.log(`Zo: ${isValidUsername("Zo")}`);
console.log(`PixelKnight: ${isValidUsername("PixelKnight")}`);
console.log(`ADMIN: ${isValidUsername("ADMIN")}`);
console.log(`CaptainCodeQuester: ${isValidUsername("CaptainCodeQuester")}`);
console.log(`Mia: ${isValidUsername("Mia")}`);
=== tests
expr | Accepts valid names | isValidUsername('Kai') === true && isValidUsername('TwelveLetter') === true
expr | Rejects names that are too short | isValidUsername('Q') === false && isValidUsername('Al') === false
expr | Rejects names that are too long | isValidUsername('ThirteenChars') === false
expr | Rejects admin in any case | isValidUsername('admin') === false && isValidUsername('AdMiN') === false
output | Prints all five results | Zo: false\nPixelKnight: true\nADMIN: false\nCaptainCodeQuester: false\nMia: true
