---
title: Page through Data with a Termination Contract
kind: theory_practice
---
=== theory
Pagination fetches manageable pieces rather than assuming one response contains everything. Follow the server’s next token, not a guessed page count. A repeated token can create an infinite loop; track visited tokens and reject a cycle. In a real client, also impose resource limits and cancellation appropriate to your use case.
=== task
Write async collectPages(fetchPage,start="first"). Each call returns {items,next}; next is a token or null. Return all items in order. Reject with Error if a token repeats. Propagate page errors.
=== hint
Use a Set for tokens you have already requested, checking before the next request.
=== starter
async function collectPages(fetchPage,start="first"){}
=== solution
async function collectPages(fetchPage, start = "first") {
    const seen = new Set(), items = [];
    let token = start;
    while (token !== null) {
        if (seen.has(token))
            throw new Error("Pagination cycle");
        seen.add(token);
        const page = await fetchPage(token);
        items.push(...page.items);
        token = page.next;
    }
    return items;
}
=== tests
expr | Collects ordered pages until null | await(async()=>{const pages={first:{items:[1,2],next:"second"},second:{items:[3],next:null}};return(await collectPages(async k=>pages[k])).join()==="1,2,3";})()
expr | Detects a repeated token | await(async()=>{try{await collectPages(async()=>({items:[],next:"first"}));return false;}catch{return true;}})()
=== quiz
? Why follow the server's `next` token instead of looping a fixed number of pages?
+ The server knows when data ends; a guessed count can skip or over-fetch pages
- Tokens are faster than page numbers
- Fixed loops cannot use `await`
> The `next` token is the server's termination contract. Stop when it is `null`.

? What happens if the server keeps returning the same `next` token and the client does not track tokens?
- The client stops after the second page
+ The client loops forever
- `fetch` throws automatically
> Nothing in the loop changes, so it never ends. A Set of visited tokens detects the cycle.

? What does this print?
```js
const items = [1];
const page = { items: [2, 3] };
items.push(page.items);
console.log(items.length);
```
- `3`
- `1`
+ `2`
> `push` adds the array as one element. To add its contents, spread it: `items.push(...page.items)`.

? When should a token be checked against the visited Set?
+ Before requesting that token's page
- After its page is fetched
- Only at the end, to report duplicates
> Checking first avoids fetching a page again and rejects the cycle right away.

? Page 3 rejects with an error. What should `collectPages` do?
+ Reject with that error
- Return the items from pages 1 and 2
- Skip page 3 and continue
> The task says to propagate page errors. Returning partial data would hide the failure.
