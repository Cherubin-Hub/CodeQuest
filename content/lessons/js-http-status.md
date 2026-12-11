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
