---
title: Parse JSON at a Boundary
kind: theory_practice
---
=== theory
`JSON.stringify` serializes supported data; `JSON.parse` reconstructs it. Invalid JSON throws a SyntaxError, and valid JSON may still have the wrong shape. For example, parsing `"null"` succeeds but does not produce a record. Validate type and required fields after parsing. Use a try/catch only where you can give a useful fallback.
=== task
Write `readSettings(text)` returning `{ theme, volume }` only when parsed JSON is a non-null, non-array object, theme is `light` or `dark`, and volume is a finite number from 0 to 100. Return null otherwise. Do not return extra input fields.
=== hint
Keep parsing inside try/catch. Reject null and arrays before validating theme and the numeric volume range.
=== starter
function readSettings(text) {
  // Parse, validate, then select fields.
}
=== solution
function readSettings(text) {
    try {
        const s = JSON.parse(text);
        if (!s || Array.isArray(s) || !["light", "dark"].includes(s.theme) || typeof s.volume !== "number" || !Number.isFinite(s.volume) || s.volume < 0 || s.volume > 100)
            return null;
        return { theme: s.theme, volume: s.volume };
    }
    catch {
        return null;
    }
}
=== tests
expr | Reads valid settings including zero | JSON.stringify(readSettings('{"theme":"dark","volume":0,"extra":1}'))==='{"theme":"dark","volume":0}'
expr | Rejects malformed and wrong-shaped data | readSettings("{")===null && readSettings("null")===null && readSettings("[]")===null
expr | Rejects invalid values | readSettings('{"theme":"blue","volume":1}')===null && readSettings('{"theme":"light","volume":"20"}')===null && readSettings('{"theme":"dark","volume":101}')===null
