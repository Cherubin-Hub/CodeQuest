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
