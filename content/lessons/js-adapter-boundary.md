---
title: Keep Domain Logic Independent of Transport
kind: theory_practice
---
=== theory
An adapter translates an external interface into the domain contract. The domain should not depend on a particular response object or storage API. This lets tests use in-memory collaborators and lets production switch transport without rewriting business rules. Keep validation close to the adapter so malformed external records never reach core calculations unchecked.
=== task
Write createUserRepository(request) returning async find(id). Call request("/users/"+encodeURIComponent(id)); return null for status 404, throw Error("HTTP <status>") for other !ok responses, otherwise parse JSON and require a string name before returning {id,name}. id comes from the requested key.
=== hint
Keep transport status handling inside the repository adapter.
=== starter
function createUserRepository(request){}
=== solution
function createUserRepository(request) {
    return { async find(id) {
            const response = await request("/users/" + encodeURIComponent(id));
            if (response.status === 404)
                return null;
            if (!response.ok)
                throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!data || typeof data.name !== "string")
                throw new Error("Invalid user");
            return { id, name: data.name };
        } };
}
=== tests
expr | Encodes the lookup key and selects domain fields | await(async()=>{let url;const repo=createUserRepository(async u=>{url=u;return {ok:true,status:200,json:async()=>({name:"Ada",secret:1})};});const user=await repo.find("a/b");return url==="/users/a%2Fb"&&user.id==="a/b"&&user.name==="Ada"&&Object.keys(user).length===2;})()
expr | Distinguishes not found from server failure | await(async()=>{if(await createUserRepository(async()=>({status:404,ok:false})).find("x")!==null)return false;try{await createUserRepository(async()=>({status:500,ok:false})).find("x");return false;}catch(e){return e.message==="HTTP 500";}})()
=== quiz
? What does an adapter do?
- Stores data in memory for speed
+ Translates an external interface into the shape your domain code expects
- Retries failing requests
> The domain works with `{ id, name }` and never needs to know about response objects.

? What does this print?
```js
console.log(encodeURIComponent("a/b"), encodeURI("a/b"));
```
+ `a%2Fb a/b`
- `a/b a/b`
- `a%2Fb a%2Fb`
> `encodeURIComponent` encodes `/` so the id stays one path segment. `encodeURI` leaves it as a separator.

? Why return `null` for a 404 but throw for a 500?
- A 404 has no status code
+ "Not found" is an expected answer; a 500 is a failure
- Throwing is only allowed for server errors
> Missing users are a normal domain result. Server failures need to surface as errors.

? Why validate the `name` inside the adapter?
- The domain can't read strings
- Validation is faster in adapters
+ So malformed external records never reach core logic
> Checking at the boundary means the rest of the code can trust what it receives.

? How does the adapter help testing?
- It removes the need for tests
- It makes requests run synchronously
+ Tests can pass an in-memory `request` fake instead of using the network
> Because `request` is injected, a fake can return any status or body instantly.
