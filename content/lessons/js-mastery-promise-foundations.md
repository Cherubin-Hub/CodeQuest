---
title: Resilient Dashboard Loader
kind: mastery
---
=== theory
📊 **Monday dashboard!** A dashboard loads several widgets at once. One flaky widget should be retried, a broken one must not blank the whole page, and the user can navigate away at any time.
=== task
Write async `loadDashboard(widgets, attempts, signal)`. Each widget is `{ name, load }`, where `load(attempt)` may return a value, return a Promise, reject, or throw synchronously.

- Validate `attempts` first: if it is not a positive integer, reject with a `RangeError` without calling any loader.
- Start **all** widgets at once (do not wait for one before starting the next).
- Each widget tries `load` up to `attempts` times, passing the 1-based attempt number, and stops at the first success.
- Before **every** attempt, if `signal.aborted` is `true`, that widget fails with `Error("Aborted")` instead.
- Resolve with results in input order: `{ name, ok: true, value }` or `{ name, ok: false, error }`, where `error` is the last error's message. One failed widget never rejects the whole call.
=== hint
Write a helper that loads one widget with a retry loop and `try`/`catch` around `await`. Map every widget through it, then use `Promise.allSettled` and turn each outcome into a result record.
=== starter
async function loadDashboard(widgets, attempts, signal) {
  // Your code here
}
=== solution
async function loadDashboard(widgets, attempts, signal) {
    if (!Number.isInteger(attempts) || attempts < 1)
        throw new RangeError("Invalid attempts");
    async function loadOne(widget) {
        let last;
        for (let i = 1; i <= attempts; i++) {
            if (signal.aborted)
                throw new Error("Aborted");
            try {
                return await widget.load(i);
            }
            catch (e) {
                last = e;
            }
        }
        throw last;
    }
    const settled = await Promise.allSettled(widgets.map(loadOne));
    return settled.map((r, i) => r.status === "fulfilled"
        ? { name: widgets[i].name, ok: true, value: r.value }
        : { name: widgets[i].name, ok: false, error: r.reason.message });
}
=== tests
expr | Loads widgets in input order | await (async()=>{const c=new AbortController();const r=await loadDashboard([{name:"sales",load:async()=>10},{name:"users",load:()=>0}],1,c.signal);return JSON.stringify(r)==='[{"name":"sales","ok":true,"value":10},{"name":"users","ok":true,"value":0}]';})()
expr | Starts every widget before any finishes | await (async()=>{const c=new AbortController();let release,secondStarted=false;const slow=new Promise(r=>{release=r;});const p=loadDashboard([{name:"a",load:()=>slow},{name:"b",load:()=>{secondStarted=true;release("A");return "B";}}],1,c.signal);const r=await p;return secondStarted&&r.map(x=>x.value).join()==="A,B";})()
expr | Retries with attempt numbers until success | await (async()=>{const c=new AbortController(),seen=[];const r=await loadDashboard([{name:"flaky",load:async i=>{seen.push(i);if(i<3)throw new Error("busy");return "ok";}}],3,c.signal);return seen.join()==="1,2,3"&&r[0].ok&&r[0].value==="ok";})()
expr | Reports the last error without hiding other widgets | await (async()=>{const c=new AbortController();let n=0;const r=await loadDashboard([{name:"bad",load:i=>{n++;throw new Error("fail "+i);}},{name:"good",load:async()=>"fine"}],2,c.signal);return n===2&&JSON.stringify(r)==='[{"name":"bad","ok":false,"error":"fail 2"},{"name":"good","ok":true,"value":"fine"}]';})()
expr | Stops retrying once aborted | await (async()=>{const c=new AbortController();let n=0;const r=await loadDashboard([{name:"x",load:async()=>{n++;c.abort();throw new Error("down");}}],5,c.signal);return n===1&&r[0].ok===false&&r[0].error==="Aborted";})()
expr | Does nothing when already aborted | await (async()=>{const c=new AbortController();c.abort();let n=0;const r=await loadDashboard([{name:"x",load:()=>n++}],2,c.signal);return n===0&&r[0].error==="Aborted";})()
expr | Rejects an invalid attempt count before loading | await (async()=>{let n=0;for(const a of [0,-1,1.5,"2"]){try{await loadDashboard([{name:"x",load:()=>n++}],a,new AbortController().signal);return false;}catch(e){if(!(e instanceof RangeError))return false;}}return n===0;})()
