---
title: Adapt a Callback API to a Promise
kind: theory_practice
---
=== theory
A Promise constructor is useful when adapting an error-first callback API. Call resolve with the value on success and reject with the error on failure. The executor runs synchronously; settlement handlers run asynchronously. Do not wrap an API already returning a Promise just to add an unnecessary layer. The first settlement wins.
=== task
Write fromCallback(start) returning a Promise. start receives done(error,value). Reject when error is non-null/non-undefined; otherwise fulfill with value. Convert synchronous start throws to rejection as well.
=== hint
Call the adapter inside the Promise executor and choose resolve or reject in done.
=== starter
function fromCallback(start){}
=== solution
function fromCallback(start) {
    return new Promise((resolve, reject) => {
        start((error, value) => {
            if (error !== null && error !== undefined)
                reject(error);
            else
                resolve(value);
        });
    });
}
=== tests
expr | Adapts a successful callback | (await fromCallback(done=>done(null,0)))===0
expr | Preserves callback and startup failures | await(async()=>{const e=new Error("x");let n=0;for(const start of [done=>done(e),()=>{throw e;}])try{await fromCallback(start);}catch(err){if(err===e)n++;}return n===2;})()
