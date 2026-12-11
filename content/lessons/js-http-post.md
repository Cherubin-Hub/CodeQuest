---
title: Send JSON with an Explicit Request Contract
kind: theory_practice
---
=== theory
An HTTP method expresses the kind of operation: GET reads a representation, while POST commonly submits data or creates a resource. A JSON request needs a serialized body and an appropriate Content-Type header. Check the response status even when sending succeeds. A frontend cannot make an operation authorized just by hiding a button; the server must enforce permissions. The request function here is injected, so no real data is sent.
=== task
Write async `postJSON(url, data, request)`. Call request once with method `POST`, headers `{ "Content-Type": "application/json" }`, and body `JSON.stringify(data)`. Return parsed response JSON on success. On !response.ok throw Error(`HTTP <status>`). Propagate request and parsing errors.
=== hint
Construct the request options explicitly and reuse the response.ok pattern from reading JSON.
=== starter
async function postJSON(url, data, request) {
  // Submit a serialized payload and handle the response.
}
=== solution
async function postJSON(url, data, request) {
    const response = await request(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!response.ok)
        throw new Error(`HTTP ${response.status}`);
    return response.json();
}
=== tests
expr | Serializes one explicit request | await (async () => { let calls = 0; let options; const result = await postJSON("/tasks", { title: "Read" }, async (url, init) => { calls++; options = init; return { ok: true, status: 201, json: async () => ({ id: 8, url }) }; }); return calls === 1 && result.id === 8 && result.url === "/tasks" && options.method === "POST" && options.headers["Content-Type"] === "application/json" && JSON.parse(options.body).title === "Read"; })()
expr | Rejects a failed response | await (async () => { try { await postJSON("/tasks", {}, async () => ({ ok: false, status: 403 })); return false; } catch (e) { return e.message === "HTTP 403"; } })()
=== quiz
? What does this print?
```js
console.log(String({ title: "Read" }));
```
+ `[object Object]`
- `{"title":"Read"}`
- `title=Read`
> Converting an object to a string does not produce JSON. A request body needs `JSON.stringify(data)`.

? Which header tells the server that the request body is JSON?
- `Accept: application/json`
- `Content-Length: json`
+ `Content-Type: application/json`
> `Content-Type` describes the body you send. `Accept` describes what you want back.

? Which HTTP method is usually used to submit data that creates a resource?
+ `POST`
- `GET`
- `HEAD`
> GET reads a representation and has no body. POST submits data, often to create something.

? The server answers a POST with status `403`. What does the request promise do?
- Rejects automatically
- Fulfills with the parsed JSON body
+ Fulfills with a response whose `ok` is `false`, so your code must throw
> Like GET, a POST with an error status is a completed exchange. Check `ok` and throw `HTTP 403` yourself.

? Why is hiding the Delete button not enough to stop unauthorized deletes?
- Buttons cannot be hidden reliably in CSS
+ Anyone can send the request directly, so the server must check permissions
- Hidden buttons still submit forms
> The frontend only controls what users see. Authorization must be enforced where the request is handled.
