---
title: Validate Data after Parsing JSON
kind: theory_practice
---
=== theory
Successful parsing does not mean a response satisfies your application contract. Validate the fields you actually need and decide whether malformed records should be rejected or skipped. Silent coercion can turn a missing amount into zero and hide upstream mistakes. This exercise rejects the entire payload so callers can show an explicit error state.
=== task
Write readUsers(payload) requiring an array of non-null records with safe-integer id>=0 and nonempty string name after trimming. Return new {id,name} records with trimmed names. Throw Error for invalid data or duplicate IDs.
=== hint
Validate the outer shape, then each record, keeping a Set of seen IDs.
=== starter
function readUsers(payload){}
=== solution
function readUsers(payload) {
    if (!Array.isArray(payload))
        throw new Error("Invalid users");
    const seen = new Set();
    return payload.map(user => {
        if (!user || !Number.isSafeInteger(user.id) || user.id < 0 || typeof user.name !== "string" || !user.name.trim() || seen.has(user.id))
            throw new Error("Invalid user");
        seen.add(user.id);
        return { id: user.id, name: user.name.trim() };
    });
}
=== tests
expr | Selects and normalizes fields | JSON.stringify(readUsers([{id:0,name:" Ada ",secret:1}]))==='[{"id":0,"name":"Ada"}]'
expr | Rejects invalid data and duplicate identities | (()=>{let n=0;for(const p of [null,[null],[{id:1,name:" "}],[{id:1,name:"A"},{id:1,name:"B"}]])try{readUsers(p);}catch{n++;}return n===4;})()
