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
=== quiz
? What's the recommended way to know whether `structuredClone` can be used?
- Check the browser name in `navigator.userAgent`
- Call it and assume it works
+ Check `typeof platform.structuredClone === "function"`
> Detect the capability itself. Browser names don't reliably tell you what's available.

? What does this print?
```js
const copy = JSON.parse(JSON.stringify({ when: new Date(0) }));
console.log(typeof copy.when);
```
- `object`
- `undefined`
+ `string`
> JSON turns a Date into an ISO string, which is why the fallback contract excludes Dates.

? What does this print?
```js
console.log(JSON.stringify({ a: undefined, b: [undefined] }));
```
- `{"a":null,"b":[null]}`
+ `{"b":[null]}`
- `{"a":undefined,"b":[undefined]}`
> JSON drops `undefined` properties and turns `undefined` in arrays into `null`.

? What does `structuredClone({ f() {} })` do?
+ Throws a `DataCloneError`
- Returns a copy with the function
- Returns `{}`
> Functions can't be cloned, by either `structuredClone` or the JSON fallback.

? Why is `{ ...value }` a poor fallback for a deep clone?
- It throws on arrays
+ It's shallow, so nested objects and arrays are still shared
- It is slower than JSON
> A fallback should keep the required meaning (an independent copy), not just avoid an error.
