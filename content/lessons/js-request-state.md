---
title: Model Loading, Success & Error Explicitly
kind: theory_practice
---
=== theory
A request is more than a data variable. The interface must distinguish idle, loading, success, and error. Publish loading before awaiting; publish success or error after settlement. Preserve falsy successful values such as 0. An explicit state shape prevents a blank screen from being confused with an empty successful response.
=== task
Write async loadState(load,publish). Publish {status:"loading"}, then {status:"success",data} on success or {status:"error",message} for an Error failure. Return the final published state.
=== hint
Publish the initial state before the try/await and the final state exactly once afterward.
=== starter
async function loadState(load,publish){}
=== solution
async function loadState(load, publish) {
    publish({ status: "loading" });
    let state;
    try {
        state = { status: "success", data: await load() };
    }
    catch (e) {
        state = { status: "error", message: e.message };
    }
    publish(state);
    return state;
}
=== tests
expr | Publishes loading before successful data | await(async()=>{const states=[];const r=await loadState(async()=>0,s=>states.push(s));return states.length===2&&states[0].status==="loading"&&r.status==="success"&&r.data===0&&states[1]===r;})()
expr | Publishes a recoverable error state | await(async()=>{const states=[];const r=await loadState(async()=>{throw new Error("offline");},s=>states.push(s));return states[0].status==="loading"&&r.status==="error"&&r.message==="offline";})()
