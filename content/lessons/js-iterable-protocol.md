---
title: Implement a Small Iterable
kind: theory_practice
---
=== theory
for...of asks an object for a fresh iterator through Symbol.iterator. An iterator’s next() returns {value,done}; done marks completion. A generator method is a concise way to implement the protocol. Return a fresh iterator for each traversal so consuming one does not exhaust all future traversals of the object.
=== task
Write countdown(start) returning an iterable object yielding start down to 1. Traversing it twice must work. Inputs are nonnegative integers.
=== hint
Return an object with a generator method stored at Symbol.iterator.
=== starter
function countdown(start){}
=== solution
function countdown(start) {
    return { [Symbol.iterator]: function* () {
            for (let n = start; n >= 1; n--)
                yield n;
        } };
}
=== tests
expr | Supports independent traversals | (()=>{const c=countdown(3);return [...c].join()==="3,2,1"&&[...c].join()==="3,2,1"&&[...countdown(0)].length===0;})()
