---
title: Book Search Client
kind: mastery
---
=== theory
🔎 **Library search!** A search box loads books from a paged API. Build the client: query URLs, HTTP and shape checks, every page in order, loading/success/error states, and no flicker when an older search finishes late.
=== task
Write `createSearch(base, request, publish)` returning async `search(query)`.

Each call to `search(query)`:

1. Publishes `{ status: "loading", query }`.
2. Requests pages starting at `1`. The URL is `base` with `q` and `page` search params set (keep params already in `base`). `request(url)` resolves to a response with `ok`, `status` and `json()`.
3. A response that is not `ok` fails with `Error("HTTP <status>")`.
4. The body is `{ items, next }`: `items` must be an array of records with a safe-integer `id` and a nonempty string `title`; keep only `{ id, title }` with the title trimmed. Anything else fails with an `Error`. `next` is the next page number or `null`. A page number that repeats fails with an `Error`.
5. The final state is `{ status: "success", query, items }` (all pages in order) or `{ status: "error", query, message }`.
6. Publish the final state **only if this is the most recently started search**. Always return the call's own final state.
=== hint
Keep a version counter in `createSearch`. Inside `search`, wrap the whole page loop in one `try`/`catch` that builds the final state, then compare versions before publishing.
=== starter
function createSearch(base, request, publish) {
  // Your code here
}
=== solution
function createSearch(base, request, publish) {
    let latest = 0;
    async function fetchPage(query, page) {
        const url = new URL(base);
        url.searchParams.set("q", query);
        url.searchParams.set("page", String(page));
        const response = await request(url.toString());
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const body = await response.json();
        if (!body || !Array.isArray(body.items))
            throw new Error("Invalid response");
        const items = body.items.map(item => {
            if (!item || !Number.isSafeInteger(item.id) || typeof item.title !== "string" || !item.title.trim())
                throw new Error("Invalid book");
            return { id: item.id, title: item.title.trim() };
        });
        return { items, next: body.next };
    }
    return async function search(query) {
        const mine = ++latest;
        publish({ status: "loading", query });
        let state;
        try {
            const seen = new Set(), items = [];
            let page = 1;
            while (page !== null) {
                if (seen.has(page))
                    throw new Error("Pagination cycle");
                seen.add(page);
                const result = await fetchPage(query, page);
                items.push(...result.items);
                page = result.next;
            }
            state = { status: "success", query, items };
        }
        catch (e) {
            state = { status: "error", query, message: e.message };
        }
        if (mine === latest)
            publish(state);
        return state;
    };
}
=== tests
expr | Builds the query URL and publishes success | await (async()=>{const urls=[],out=[];const s=createSearch("https://api.example.test/books?lang=en",async u=>{urls.push(u);return {ok:true,status:200,json:async()=>({items:[{id:1,title:" Dune ",extra:true}],next:null})};},x=>out.push(x));const r=await s("sci & fi");const u=new URL(urls[0]);return urls.length===1&&u.searchParams.get("q")==="sci & fi"&&u.searchParams.get("page")==="1"&&u.searchParams.get("lang")==="en"&&out.length===2&&out[0].status==="loading"&&out[0].query==="sci & fi"&&out[1]===r&&JSON.stringify(r)==='{"status":"success","query":"sci & fi","items":[{"id":1,"title":"Dune"}]}';})()
expr | Collects every page in order | await (async()=>{const pages={1:{items:[{id:1,title:"A"}],next:2},2:{items:[{id:2,title:"B"}],next:3},3:{items:[],next:null}};const s=createSearch("https://x.test/b",async u=>({ok:true,status:200,json:async()=>pages[new URL(u).searchParams.get("page")]}),()=>{});const r=await s("q");return r.status==="success"&&r.items.map(b=>b.title).join()==="A,B";})()
expr | Turns HTTP failures into an error state | await (async()=>{const out=[];const s=createSearch("https://x.test/b",async()=>({ok:false,status:503,json:async()=>({})}),x=>out.push(x));const r=await s("q");return JSON.stringify(r)==='{"status":"error","query":"q","message":"HTTP 503"}'&&out[1]===r;})()
expr | Rejects badly shaped data | await (async()=>{let n=0;for(const body of [null,{items:"no"},{items:[{id:"1",title:"A"}],next:null},{items:[{id:1,title:"  "}],next:null}]){const s=createSearch("https://x.test/b",async()=>({ok:true,status:200,json:async()=>body}),()=>{});if((await s("q")).status==="error")n++;}return n===4;})()
expr | Detects a repeated page | await (async()=>{let calls=0;const s=createSearch("https://x.test/b",async()=>{calls++;return {ok:true,status:200,json:async()=>({items:[],next:1})};},()=>{});const r=await s("q");return r.status==="error"&&calls===1;})()
expr | Ignores a late older search | await (async()=>{const out=[];let finish;const s=createSearch("https://x.test/b",u=>new URL(u).searchParams.get("q")==="old"?new Promise(r=>{finish=r;}):Promise.resolve({ok:true,status:200,json:async()=>({items:[{id:2,title:"New"}],next:null})}),x=>out.push(x));const first=s("old");const second=await s("new");finish({ok:true,status:200,json:async()=>({items:[{id:1,title:"Old"}],next:null})});const old=await first;return old.status==="success"&&old.items[0].title==="Old"&&second.items[0].title==="New"&&out.map(x=>x.status+":"+x.query).join()==="loading:old,loading:new,success:new";})()
