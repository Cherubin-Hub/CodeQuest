---
title: Final Project: Bounded Task Pool
kind: project
---
=== theory
Build a task pool that processes many independent operations while limiting simultaneous work. This Advanced final project combines promises, worker queues, ordered result storage, and error isolation. Tasks are injected functions rather than real network requests, so tests can observe concurrency deterministically. Do not use timers to guess when tasks finish.
=== task
Implement async `runPool(tasks, limit)`.
1. Validate limit as a positive integer; otherwise reject with RangeError before starting tasks.
2. Start at most limit tasks concurrently, in input order. Each task is a function returning a value or Promise, or throwing.
3. Return outcomes in input order: `{ok:true,value}` or `{ok:false,error}` where error is the thrown Error message.
4. A failure must not prevent other tasks from running. Every task runs exactly once.
5. Await all tasks before returning. Empty input returns [].
6. Leave the tasks array unchanged and keep separate invocations independent.
=== hint
Share a cursor between at most limit async workers. Reserve an index before awaiting, catch per-task failures, and await all workers.
=== starter
async function runPool(tasks, limit) {
  // Design a shared cursor and a bounded set of workers.
}
=== solution
async function runPool(tasks, limit) {
    if (!Number.isInteger(limit) || limit < 1)
        throw new RangeError("Invalid limit");
    let next = 0;
    const results = new Array(tasks.length);
    async function worker() {
        while (next < tasks.length) {
            const index = next++;
            try {
                results[index] = { ok: true, value: await tasks[index]() };
            }
            catch (e) {
                results[index] = { ok: false, error: e.message };
            }
        }
    }
    await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, () => worker()));
    return results;
}
=== tests
expr | Returns outcomes in input order and isolates failures | JSON.stringify(await runPool([async()=>3,()=>{throw new Error("sync");},async()=>{throw new Error("async");},()=>0],2))==='[{"ok":true,"value":3},{"ok":false,"error":"sync"},{"ok":false,"error":"async"},{"ok":true,"value":0}]'
expr | Enforces the bound and actually starts concurrent work | await (async()=>{let active=0,peak=0;const releases=[];const started=[];const tasks=[0,1,2,3].map(i=>()=>{started.push(i);active++;peak=Math.max(peak,active);return new Promise(resolve=>releases.push(()=>{active--;resolve(i);}));});const pending=runPool(tasks,2);for(let n=0;n<12;n++){await Promise.resolve();if(releases.length)releases.shift()();}const r=await pending;return peak===2&&active===0&&started.join()==="0,1,2,3"&&r.map(x=>x.value).join()==="0,1,2,3";})()
expr | Runs tasks exactly once without modifying inputs | await (async()=>{let calls=0;const a=()=>++calls,b=()=>++calls;const tasks=[a,b];const r=await runPool(tasks,1);return calls===2&&tasks[0]===a&&tasks[1]===b&&r.length===2&&(await runPool([],5)).length===0;})()
expr | Rejects invalid limits before side effects | await (async()=>{let calls=0,errors=0;for(const n of [0,-1,1.5,Infinity])try{await runPool([()=>calls++],n);}catch(e){if(e instanceof RangeError)errors++;}return errors===4&&calls===0;})()
expr | Supports limits larger than the task count | JSON.stringify(await runPool([()=>7],10))==='[{"ok":true,"value":7}]'
