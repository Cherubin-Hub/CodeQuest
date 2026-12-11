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
