---
title: Yield Values Lazily
kind: theory_practice
---
=== theory
A generator function uses `function*` and pauses at each yield. Calling it returns an iterator; the body starts when next() is called. A for...of loop consumes yielded values. Generators can represent a sequence without building the whole array up front, although a consumer can still exhaust memory by collecting a huge sequence.
=== task
Implement generator `range(start,end,step=1)` yielding start up to but excluding end. Require a positive finite step, otherwise throw RangeError on iteration. If start>=end, yield nothing.
=== hint
Validate the step when iteration begins, then use a for loop whose body yields the current value.
=== starter
function* range(start,end,step=1) {
  // Validate, then yield each value.
}
=== solution
function* range(start, end, step = 1) {
    if (!Number.isFinite(step) || step <= 0)
        throw new RangeError("Invalid step");
    for (let n = start; n < end; n += step)
        yield n;
}
=== tests
expr | Yields correct exclusive ranges | [...range(1,7,2)].join()==="1,3,5" && [...range(0,3)].join()==="0,1,2"
expr | Handles empty ranges and invalid steps | (()=>{let n=0;for(const s of [0,-1,Infinity])try{[...range(0,3,s)];}catch(e){if(e instanceof RangeError)n++;}return n===3&&[...range(4,4)].length===0;})()
