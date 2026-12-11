---
title: Use Feature Detection with a Deliberate Fallback
kind: theory_practice
---
=== theory
A modern API may be absent in some target environments. Detect the capability you need rather than guessing from a browser name. A fallback should preserve the required semantics, not merely avoid an error. Check official documentation and compatibility tables when choosing targets. This lab injects a platform object to make both paths testable.
=== task
Write clonePlain(value,platform). If platform.structuredClone is a function, use it once. Otherwise clone JSON-compatible plain data with JSON stringify/parse. This fallback contract explicitly excludes functions, Dates, undefined and cycles.
=== hint
Check typeof before calling the capability, and keep the fallback limitations explicit.
=== starter
function clonePlain(value,platform){}
=== solution
function clonePlain(value, platform) {
    return typeof platform.structuredClone === "function" ? platform.structuredClone(value) : JSON.parse(JSON.stringify(value));
}
=== tests
expr | Uses an available capability | (()=>{let calls=0;const result=clonePlain({a:1},{structuredClone:v=>{calls++;return {...v};}});return calls===1&&result.a===1;})()
expr | Falls back within the documented data contract | (()=>{const a={items:[1,2]},b=clonePlain(a,{});b.items.push(3);return a.items.length===2&&b.items.length===3;})()
