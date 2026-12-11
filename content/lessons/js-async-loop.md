---
title: Await Repeated Work in Order
kind: theory_practice
---
=== theory
Array.forEach ignores callback return values, so forEach(async ...) does not give the caller a Promise for all work. Use for...of with await for sequential tasks, or map plus Promise.all for independent concurrent work. Decide which ordering and failure behavior the application needs before choosing syntax.
=== task
Write async mapSequential(items,transform) returning transformed values in input order. Finish each transform before starting the next and stop on failure. Pass value and index.
=== hint
Use an indexed loop whose body awaits transform before advancing.
=== starter
async function mapSequential(items,transform){}
=== solution
async function mapSequential(items, transform) {
    const out = [];
    for (let i = 0; i < items.length; i++)
        out.push(await transform(items[i], i));
    return out;
}
=== tests
expr | Finishes one operation before starting another | await(async()=>{const trace=[];const out=await mapSequential([2,4],async(v,i)=>{trace.push("start"+i);await Promise.resolve();trace.push("end"+i);return v*2;});return trace.join()==="start0,end0,start1,end1"&&out.join()==="4,8";})()
expr | Stops after the first failure | await(async()=>{let n=0;try{await mapSequential([1,2,3],async()=>{if(++n===2)throw new Error("stop");});return false;}catch{return n===2;}})()
