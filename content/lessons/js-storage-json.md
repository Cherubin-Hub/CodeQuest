---
title: Persist a Small Preference Record
kind: theory_practice
---
=== theory
Storage.getItem returns a string or null. JSON converts supported records into strings and back, but invalid text throws while valid JSON can have an unexpected shape. Keep parsing and validation together. Real storage can be unavailable or full, so persistence should be treated as a fallible boundary. The lab storage is reset for each run.
=== task
Write saveTheme(storage,theme) storing JSON {theme} at key settings for light/dark only; throw Error otherwise. Write loadTheme(storage) returning the stored valid theme or dark if absent, malformed, or wrong-shaped.
=== hint
Catch parse failures and validate the parsed theme before returning it.
=== starter
function saveTheme(storage,theme){}
function loadTheme(storage){}
=== setup
{"runtime":"browser","html":""}
=== solution
function saveTheme(storage, theme) {
    if (!["light", "dark"].includes(theme))
        throw new Error("Invalid theme");
    storage.setItem("settings", JSON.stringify({ theme }));
}
function loadTheme(storage) {
    try {
        const value = JSON.parse(storage.getItem("settings"));
        return value && ["light", "dark"].includes(value.theme) ? value.theme : "dark";
    }
    catch {
        return "dark";
    }
}
=== tests
expr | Round-trips an accepted setting | (()=>{localStorage.clear();saveTheme(localStorage,"light");return loadTheme(localStorage)==="light";})()
expr | Recovers from malformed and missing records | (()=>{localStorage.clear();if(loadTheme(localStorage)!=="dark")return false;localStorage.setItem("settings","{");return loadTheme(localStorage)==="dark";})()

=== quiz
? What does `storage.getItem("settings")` return when nothing is stored?
- `undefined`
- `"{}"`
+ `null`
> `getItem` returns a string, or `null` when the key is missing.

? What does `JSON.stringify({ theme: "dark" })` return?
+ `'{"theme":"dark"}'`
- `{ theme: "dark" }`
- `"[object Object]"`
> Storage holds strings, so serialize records with `JSON.stringify` before saving.

? What does `JSON.parse(null)` return?
- It throws a `SyntaxError`
+ `null`
- `{}`
> `null` becomes the text `"null"`, which is valid JSON. Reading `.theme` from the result would then throw, so validate the shape.

? Stored text is `"[1,2]"`. Why can't `loadTheme` just return `JSON.parse(text).theme`?
- Arrays can't be parsed
+ It parses fine but has the wrong shape, so `theme` is `undefined`
- `JSON.parse` returns a string
> Valid JSON can still be the wrong shape. Check that the parsed theme is `"light"` or `"dark"`.
