---
title: Allowlist Fields at an Update Boundary
kind: theory_practice
---
=== theory
Copying arbitrary incoming keys into a settings object can modify fields that were never intended to be editable. Prefer selecting known allowed fields and validating their values. Object-prototype keys deserve particular care, but blocking only one suspicious key is weaker than defining the exact update schema. Server-side authorization remains necessary for protected data.
=== task
Write updatePreferences(current,patch) returning a new object changing only theme (light/dark) and pageSize (integer 1..100). Ignore all other fields, including role and __proto__. Ignore invalid values; preserve current input.
=== hint
Assign only allowlisted own fields after validating each one.
=== starter
function updatePreferences(current,patch){}
=== solution
function updatePreferences(current, patch) {
    const next = { ...current };
    if (Object.hasOwn(patch, "theme") && ["light", "dark"].includes(patch.theme))
        next.theme = patch.theme;
    if (Object.hasOwn(patch, "pageSize") && Number.isInteger(patch.pageSize) && patch.pageSize >= 1 && patch.pageSize <= 100)
        next.pageSize = patch.pageSize;
    return next;
}
=== tests
expr | Allows only valid preference updates | (()=>{const a={theme:"dark",pageSize:10,role:"user"},b=updatePreferences(a,{theme:"light",pageSize:20,role:"admin"});return b.theme==="light"&&b.pageSize===20&&b.role==="user"&&a.theme==="dark";})()
expr | Rejects invalid and prototype-like keys | (()=>{const b=updatePreferences({theme:"dark",pageSize:10},JSON.parse('{"__proto__":{"admin":true},"pageSize":0}'));return b.pageSize===10&&!Object.hasOwn(b,"__proto__")&&b.admin===undefined;})()
=== quiz
? What does this print?
```js
const current = { theme: "dark", role: "user" };
const next = Object.assign({}, current, { role: "admin" });
console.log(next.role);
```
- `user`
- `undefined`
+ `admin`
> `Object.assign` copies every incoming key, including ones that were never meant to be editable.

? What does this print?
```js
const patch = JSON.parse('{"__proto__": {"admin": true}}');
console.log(Object.hasOwn(patch, "__proto__"));
const target = {};
Object.assign(target, patch);
console.log(target.admin);
```
+ `true`, then `true`
- `false`, then `undefined`
- `true`, then `undefined`
> `JSON.parse` creates an own `__proto__` key. Copying it with assignment changes the target's prototype.

? Which approach is strongest for accepting updates?
- Copy everything except `__proto__`
- Copy everything, then delete `role`
+ Read only the known allowed fields and validate each value
> Blocking individual keys misses whatever you didn't think of. An exact schema accepts only what you intend.

? Which `pageSize` value should be ignored?
- `1`
- `100`
+ `"20"`
- `50`
> The rule is an integer from 1 to 100. The string `"20"` is not a number, so it is invalid.

? Does a client-side allowlist protect a user's `role` from being changed?
- Yes, the field is ignored
+ No, the server must also enforce authorization
> Anyone can send requests directly. The allowlist is a good habit, not a security boundary.
