---
title: Keep the Application Working When Saving Fails
kind: theory_practice
---
=== theory
Storage failures are normal boundary failures, not a reason to destroy the current interface state. A save helper can return a success flag while the caller keeps its in-memory result. Be clear about durability: a failed save means a refresh may lose changes. Catch the storage operation itself, not just JSON conversion.
=== task
Write trySave(storage,key,value) serializing value as JSON and returning true if setItem succeeds, false if serialization or storage throws. Do not hide failures behind a true result.
=== hint
Put both stringify and setItem inside try, returning false from catch.
=== starter
function trySave(storage,key,value){}
=== setup
{"runtime":"browser","html":""}
=== solution
function trySave(storage, key, value) {
    try {
        const text = JSON.stringify(value);
        if (text === undefined)
            return false;
        storage.setItem(key, text);
        return true;
    }
    catch {
        return false;
    }
}
=== tests
expr | Stores serialized data | (()=>{localStorage.clear();return trySave(localStorage,"x",{n:2})&&localStorage.getItem("x")==="{\"n\":2}";})()
expr | Reports a failing boundary | !trySave({setItem(){throw new Error("full");}},"x",[])
expr | Rejects values without a JSON representation | !trySave(localStorage,"missing",undefined) && (() => { const circular = {}; circular.self = circular; return !trySave(localStorage,"cycle",circular); })()

=== quiz
? Which can throw while saving?
- Only `JSON.stringify`
- Only `storage.setItem`
+ Both `JSON.stringify` (e.g. circular data) and `setItem` (e.g. storage full)
> Put both calls inside the `try`, not just the JSON conversion.

? What does `JSON.stringify` do with an object that refers to itself?
- Returns `"{}"`
+ Throws a `TypeError`
- Returns `undefined`
> Circular structures can't be turned into JSON, so serialization itself can fail.

? A save failed. What should happen to the current in-memory data?
+ Keep it, and report that the save failed
- Clear it, so it matches storage
- Reload the page
> Storage failure is a normal boundary failure; don't destroy the interface state.

? Why should `trySave` return `false` instead of `true` when saving fails?
- `true` would throw an error
+ The caller needs to know a refresh may lose the changes
- `false` retries the save automatically
> Hiding a failure behind `true` makes the caller believe the data is durable.
