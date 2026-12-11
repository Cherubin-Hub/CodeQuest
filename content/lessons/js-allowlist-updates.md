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
