---
title: Distinguish HTTP Failure from Network Failure
kind: theory_practice
---
=== theory
An HTTP response with status 404 or 500 is still a completed HTTP exchange. fetch normally fulfills with that Response, so a catch alone is insufficient. Check ok (statuses 200 through 299) before interpreting the body. A rejection represents a transport failure or cancellation instead. This lab provides a deterministic fetch fixture, not a real network connection.
=== task
Write async fetchJSON(url,request=fetch). Await request(url), reject with Error("HTTP <status>") when !ok, otherwise return response.json(). Propagate rejected requests.
=== hint
Check response.ok before awaiting json().
=== starter
async function fetchJSON(url,request=fetch){}
=== setup
{"runtime":"browser","html":"","responses":{"/ok":{"body":{"name":"Ada"}},"/missing":{"status":404,"body":{"error":"missing"}}}}
=== solution
async function fetchJSON(url, request = fetch) {
    const response = await request(url);
    if (!response.ok)
        throw new Error(`HTTP ${response.status}`);
    return response.json();
}
=== tests
expr | Parses successful JSON | (await fetchJSON("/ok")).name==="Ada"
expr | Rejects HTTP errors | await(async()=>{try{await fetchJSON("/missing");return false;}catch(e){return e.message==="HTTP 404";}})()
expr | Propagates transport errors | await(async()=>{const e=new Error("offline");try{await fetchJSON("/x",async()=>{throw e;});return false;}catch(err){return err===e;}})()
=== quiz
? A `fetch` call gets a `404` response from the server. What does the promise do?
- Rejects with an error
+ Fulfills with a Response whose `ok` is `false`
- Fulfills with `null`
> A 404 is still a completed HTTP exchange, so `fetch` fulfills. You must check `ok` yourself.

? Which status codes make `response.ok` true?
+ `200` through `299`
- Only `200`
- Anything below `400`
> `ok` is true only for the 2xx range. A redirect status or a 404 gives `false`.

? What does this print in Node 20+?
```js
const r = new Response("{}", { status: 500 });
console.log(r.ok, r.status);
```
+ `false 500`
- `true 500`
- `false 200`
> A 500 response is outside 200–299, so `ok` is `false`; `status` keeps the actual code.

? When does `fetch` reject?
- Whenever the status is not 200
- When the body is not valid JSON
+ On a transport failure such as being offline, or when the request is aborted
> Rejection means no HTTP response was received. JSON problems only appear later, when you call `json()`.

? Which code handles both a successful and a failed HTTP response correctly?
- `const res = await request(url); return res.json();`
- `const res = await request(url); if (res.status === 404) throw new Error(...); return res.json();`
+ `const res = await request(url); if (!res.ok) throw new Error(...); return res.json();`
> Check `ok` before reading the body. Testing only for 404 lets a 500 through.
