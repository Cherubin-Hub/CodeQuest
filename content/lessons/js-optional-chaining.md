---
title: Read Optional Nested Data
kind: theory_practice
---
=== theory
External records may omit entire branches. `record.contact?.email` returns `undefined` if contact is nullish instead of throwing. Chain each optional branch, and use `??` for a fallback. Optional chaining is for genuinely optional data; it should not hide missing fields that your program requires.
=== task
Write `cityOf(user)` returning `user.profile.address.city`, or `Unknown` when the user or any branch or city is nullish. Keep a deliberately empty city string.
=== hint
Every optional branch needs ?. Use ?? for the final fallback so an empty string survives.
=== starter
function cityOf(user) {
  // Safely read optional data.
}
=== solution
function cityOf(user) {
    return user?.profile?.address?.city ?? "Unknown";
}
=== tests
expr | Reads a present city | cityOf({profile:{address:{city:"Cebu"}}}) === "Cebu"
expr | Handles missing branches | cityOf(null) === "Unknown" && cityOf({profile:{}}) === "Unknown"
expr | Keeps an empty string | cityOf({profile:{address:{city:""}}}) === ""

=== quiz
? With `const u = {};`, what is `u.contact?.email`?
+ `undefined`
- `null`
- A `TypeError` is thrown
> `?.` stops and returns `undefined` when `contact` is nullish.

? With the same `u`, what happens with `u.contact.email`?
- It returns `undefined`
+ A `TypeError` is thrown
- It returns `""`
> Reading a property of `undefined` throws. That is what `?.` guards against.

? What does `"" ?? "Unknown"` give?
- `"Unknown"`
+ `""`
- `undefined`
> `??` uses the fallback only for `null` or `undefined`, so an empty string is kept.

? What does `"" || "Unknown"` give?
+ `"Unknown"`
- `""`
- `false`
> `||` treats any falsy value, including `""`, as missing. That's why `??` suits this task better.

? If `user` itself may be `null`, which expression is safe?
- `user.profile?.address?.city`
+ `user?.profile?.address?.city`
- `user?.profile.address.city`
> Every branch that may be nullish needs its own `?.`, including `user`.
