---
title: Prevent an Older Response from Replacing Newer Data
kind: theory_practice
---
=== theory
Two requests can finish in the reverse order from which they started. Cancellation helps when supported, but a generation token also prevents stale completions from publishing. Increment the token when starting work, remember its local value, and publish only if it still matches. The operation itself may still finish; the guard controls ownership of the interface state.
=== task
Write createLatestLoader(publish) returning async run(load). Only the most recently started call may publish its successful result. Return every caller’s own result. Propagate errors; do not publish failures in this exercise.
=== hint
Capture a version number before awaiting, then compare it with the latest version afterward.
=== starter
function createLatestLoader(publish){}
=== solution
function createLatestLoader(publish) {
    let version = 0;
    return async (load) => {
        const mine = ++version;
        const value = await load();
        if (mine === version)
            publish(value);
        return value;
    };
}
=== tests
expr | Ignores a late older success | await(async()=>{const out=[];const run=createLatestLoader(v=>out.push(v));let finish;const first=run(()=>new Promise(r=>finish=r));const second=run(async()=>"new");await second;finish("old");return(await first)==="old"&&out.join()==="new";})()
