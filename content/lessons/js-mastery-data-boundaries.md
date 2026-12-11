---
title: Support Ticket Import
kind: mastery
---
=== theory
🎫 **The help desk is importing tickets** that other systems sent as JSON text. Some are broken, some have bad ticket codes, and one bad ticket must not stop the whole import.

Combine rest/spread, JSON validation, regular expressions and `throw`/`try`/`catch`.
=== task
A valid ticket is JSON for an object (not `null`, not an array) with:

- `code`: a string of two uppercase letters, a hyphen and four digits, like `"AB-0042"`
- `hours`: a finite number greater than `0`

Write two functions:

- `readTicket(text)` — parse `text` and return a new object with **only** `code` and `hours`. If the data has the wrong shape or values, `throw` a `TypeError` with the message `Invalid ticket`. (Malformed JSON may simply throw its own `SyntaxError`.)
- `importTickets(...texts)` — accept any number of JSON texts, read each with `readTicket`, and return `{ tickets, rejected }`: the valid tickets in order and the **count** of texts that failed.

Then print:

```js
const batch = ['{"code":"AB-0042","hours":2,"secret":"x"}', '{"code":"ab-1","hours":1}', '{oops', '{"code":"ZZ-9999","hours":0.5}'];
const result = importTickets(...batch);
console.log(JSON.stringify(result.tickets));
console.log("Rejected:", result.rejected);
```

Expected output:

```
[{"code":"AB-0042","hours":2},{"code":"ZZ-9999","hours":0.5}]
Rejected: 2
```
=== hint
In `readTicket`, check the parsed value step by step and throw as soon as something is wrong; anchor the pattern with `^` and `$`. In `importTickets`, the rest parameter is an array: loop over it and wrap each `readTicket` call in its own `try`/`catch`.
=== starter
function readTicket(text) {
  // Your code here
}

function importTickets(...texts) {
  // Your code here
}

const batch = ['{"code":"AB-0042","hours":2,"secret":"x"}', '{"code":"ab-1","hours":1}', '{oops', '{"code":"ZZ-9999","hours":0.5}'];
const result = importTickets(...batch);
console.log(JSON.stringify(result.tickets));
console.log("Rejected:", result.rejected);
=== solution
function readTicket(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        typeof data.code !== "string" || !/^[A-Z]{2}-[0-9]{4}$/.test(data.code) ||
        typeof data.hours !== "number" || !Number.isFinite(data.hours) || data.hours <= 0) {
        throw new TypeError("Invalid ticket");
    }
    return { code: data.code, hours: data.hours };
}

function importTickets(...texts) {
    const tickets = [];
    let rejected = 0;
    for (const text of texts) {
        try {
            tickets.push(readTicket(text));
        } catch {
            rejected++;
        }
    }
    return { tickets, rejected };
}

const batch = ['{"code":"AB-0042","hours":2,"secret":"x"}', '{"code":"ab-1","hours":1}', '{oops', '{"code":"ZZ-9999","hours":0.5}'];
const result = importTickets(...batch);
console.log(JSON.stringify(result.tickets));
console.log("Rejected:", result.rejected);
=== tests
output | Prints the import result | [{"code":"AB-0042","hours":2},{"code":"ZZ-9999","hours":0.5}]\nRejected: 2
expr | Reads only the needed fields | JSON.stringify(readTicket('{"hours":3,"code":"QA-1234","x":1}'))==='{"code":"QA-1234","hours":3}'
expr | Throws a TypeError for bad shapes | ['null','[]','"AB-1234"','{"code":"AB-1234"}'].every(t=>{try{readTicket(t);return false;}catch(e){return e instanceof TypeError&&e.message==="Invalid ticket";}})
expr | Rejects bad codes and hours | ['{"code":"AB-12345","hours":1}','{"code":" AB-1234","hours":1}','{"code":"AB-1234","hours":0}','{"code":"AB-1234","hours":"2"}'].every(t=>{try{readTicket(t);return false;}catch(e){return e.message==="Invalid ticket";}})
expr | Imports with no texts | (()=>{const r=importTickets();return Array.isArray(r.tickets)&&r.tickets.length===0&&r.rejected===0;})()
expr | Keeps going after failures | (()=>{const r=importTickets("{","[1]",'{"code":"CD-0001","hours":1}');return r.rejected===2&&r.tickets.length===1&&r.tickets[0].code==="CD-0001";})()
code | Uses a rest parameter | /importTickets\s*\(\s*\.\.\.\w+\s*\)/
