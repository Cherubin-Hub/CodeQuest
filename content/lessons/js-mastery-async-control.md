---
title: Upload Queue with Timeouts
kind: mastery
---
=== theory
☁️ **Photo backup!** An old upload library reports results through callbacks. Wrap it in Promises, upload files one at a time, and give up on a file that takes too long instead of waiting forever.
=== task
Write async `uploadAll(files, upload, ms)` that resolves with the uploaded URLs in order.

- `upload(file, done)` is callback-style: it calls `done(error, url)`. A non-null, non-undefined `error` means failure. `upload` may also throw synchronously.
- Upload files **one at a time**: start the next file only after the previous one succeeded.
- If a file's upload does not finish within `ms` milliseconds, reject with `Error("Timeout: <file>")`.
- Stop at the first failure (callback error, throw, or timeout) and reject with that error. Later files are never started.
- No files resolves with `[]`.
=== hint
Turn one upload into a Promise with `new Promise((resolve, reject) => ...)`. Race it against a Promise that rejects after `setTimeout`, and `await` the race inside a `for...of` loop.
=== starter
async function uploadAll(files, upload, ms) {
  // Your code here
}
=== solution
function uploadOne(file, upload) {
    return new Promise((resolve, reject) => {
        upload(file, (error, url) => {
            if (error !== null && error !== undefined)
                reject(error);
            else
                resolve(url);
        });
    });
}

async function uploadAll(files, upload, ms) {
    const urls = [];
    for (const file of files) {
        let timer;
        const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(`Timeout: ${file}`)), ms);
        });
        try {
            urls.push(await Promise.race([uploadOne(file, upload), timeout]));
        }
        finally {
            clearTimeout(timer);
        }
    }
    return urls;
}
=== tests
expr | Uploads one file at a time in order | await (async()=>{const trace=[];const r=await uploadAll(["a.jpg","b.jpg"],(f,done)=>{trace.push("start "+f);Promise.resolve().then(()=>{trace.push("end "+f);done(null,"/u/"+f);});},100);return r.join()==="/u/a.jpg,/u/b.jpg"&&trace.join()==="start a.jpg,end a.jpg,start b.jpg,end b.jpg";})()
expr | Treats a missing error as success | await (async()=>{const r=await uploadAll(["x"],(f,done)=>done(undefined,""),100);return r.length===1&&r[0]==="";})()
expr | Stops at a callback error | await (async()=>{const e=new Error("denied");const started=[];try{await uploadAll(["a","b","c"],(f,done)=>{started.push(f);f==="b"?done(e):done(null,f);},100);return false;}catch(err){return err===e&&started.join()==="a,b";}})()
expr | Rejects a synchronous throw | await (async()=>{const e=new Error("crash");try{await uploadAll(["a"],()=>{throw e;},100);return false;}catch(err){return err===e;}})()
expr | Times out a stuck upload | await (async()=>{const started=[];try{await uploadAll(["a","b","c"],(f,done)=>{started.push(f);if(f!=="b")done(null,f);},20);return false;}catch(e){return e.message==="Timeout: b"&&started.join()==="a,b";}})()
expr | Handles no files | (await uploadAll([],()=>{throw new Error("x");},10)).length===0
