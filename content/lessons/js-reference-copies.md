---
title: Copy without Changing the Original
kind: theory_practice
---
=== theory
Objects are reference values. `const b = a` gives two names for the same object. `{ ...a }` makes a new outer object, but nested objects remain shared. To change one nested branch immutably, copy both levels: `{ ...record, settings: { ...record.settings, theme: "light" } }`. Preserve fields you are not changing.
=== task
Write `withTheme(profile, theme)` returning a new profile and a new `settings` object with the requested theme. Preserve all other fields, including other settings, and leave the input untouched.
=== hint
Copy profile and profile.settings separately with object spread; place the changed theme after the spread.
=== starter
function withTheme(profile, theme) {
  // Copy the changed branch.
}
=== solution
function withTheme(profile, theme) {
    return { ...profile, settings: { ...profile.settings, theme } };
}
=== tests
expr | Updates only the requested setting | (() => { const p = {name:"A", settings:{theme:"dark",volume:0}}; const q = withTheme(p,"light"); return q.name === "A" && q.settings.volume === 0 && q.settings.theme === "light"; })()
expr | Does not mutate or alias the changed branch | (() => { const p={settings:{theme:"dark"}}; const q=withTheme(p,"light"); return q!==p && q.settings!==p.settings && p.settings.theme==="dark"; })()
