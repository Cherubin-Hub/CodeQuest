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
