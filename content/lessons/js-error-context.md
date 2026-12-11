---
title: Preserve the Cause When Adding Context
kind: theory_practice
---
=== theory
A low-level failure can be difficult to interpret at an application boundary. Error accepts a cause option so you can add a useful message while retaining the original error for diagnostics. Avoid replacing every error with a generic string that loses its identity and details. User-facing messages should not expose credentials or raw server internals.
=== task
Write async loadConfig(load) returning the awaited result, or throwing Error("Could not load configuration",{cause:original}) when load fails synchronously or asynchronously.
=== hint
Catch the original error into a cause variable and pass it in the Error options.
=== starter
async function loadConfig(load){}
=== solution
async function loadConfig(load) {
    try {
        return await load();
    }
    catch (cause) {
        throw new Error("Could not load configuration", { cause });
    }
}
=== tests
expr | Preserves successful values | (await loadConfig(async()=>0))===0
expr | Keeps original failure identity | await(async()=>{const cause=new Error("disk");try{await loadConfig(()=>{throw cause;});return false;}catch(e){return e.message==="Could not load configuration"&&e.cause===cause;}})()
