---
title: Autosaving Draft Editor
kind: mastery
---
=== theory
📝 A notes editor should save drafts after the user pauses typing, never save stale text, report how long saves take, and leave no timers behind when the editor closes. Combine debouncing with an injected scheduler, resource cleanup, and measurement with an injected clock.
=== task
Write `createAutosave(save, { delay, schedule, cancel, now })` returning `{ change, flush, close, stats }`:

- `change(text)` debounces: it cancels any pending save handle and schedules a new one with `schedule(job, delay)`. Only the latest text is saved. Throws an `Error` after `close()`.
- When a save runs (from the scheduler or `flush`), call `save(text)` once, timing it with `now()` before and after.
- `flush()` saves pending text immediately (cancelling its handle); with nothing pending it does nothing.
- `close()` flushes pending text, then closes. Calling it again does nothing.
- `stats()` returns `{ saves, lastDuration }`, with `lastDuration` `null` before the first save.

Handles may be `0`, so track "pending" separately from the handle. The starter prints:

```
Hello | Hello!
{"saves":2,"lastDuration":5}
0
```
=== hint
Keep `pending` (boolean), `handle`, and `latestText`. Write one internal `runSave()` that both the scheduled job and `flush` use.
=== starter
// A fake scheduler so time is controlled by the test, not the clock.
const jobs = new Map();
let nextId = -1, time = 0;
const schedule = (job, delay) => { jobs.set(++nextId, job); return nextId; };
const cancel = id => { jobs.delete(id); };
const runJobs = () => { for (const [id, job] of [...jobs]) { jobs.delete(id); job(); } };

function createAutosave(save, { delay, schedule, cancel, now }) {
  // Your code here
}

const saved = [];
const editor = createAutosave(text => { time += 5; saved.push(text); }, { delay: 300, schedule, cancel, now: () => time });
editor.change("H");
editor.change("He");
editor.change("Hello");
runJobs();
editor.change("Hello!");
editor.close();
editor.close();
console.log(saved.join(" | "));
console.log(JSON.stringify(editor.stats()));
console.log(jobs.size);
=== solution
// A fake scheduler so time is controlled by the test, not the clock.
const jobs = new Map();
let nextId = -1, time = 0;
const schedule = (job, delay) => { jobs.set(++nextId, job); return nextId; };
const cancel = id => { jobs.delete(id); };
const runJobs = () => { for (const [id, job] of [...jobs]) { jobs.delete(id); job(); } };

function createAutosave(save, { delay, schedule, cancel, now }) {
  let pending = false, handle, latestText, closed = false;
  let saves = 0, lastDuration = null;

  function runSave() {
    pending = false;
    const start = now();
    save(latestText);
    lastDuration = now() - start;
    saves++;
  }

  function flush() {
    if (!pending) return;
    cancel(handle);
    runSave();
  }

  return {
    change(text) {
      if (closed) throw new Error("Editor is closed");
      if (pending) cancel(handle);
      latestText = text;
      pending = true;
      handle = schedule(runSave, delay);
    },
    flush,
    close() {
      if (closed) return;
      flush();
      closed = true;
    },
    stats() {
      return { saves, lastDuration };
    },
  };
}

const saved = [];
const editor = createAutosave(text => { time += 5; saved.push(text); }, { delay: 300, schedule, cancel, now: () => time });
editor.change("H");
editor.change("He");
editor.change("Hello");
runJobs();
editor.change("Hello!");
editor.close();
editor.close();
console.log(saved.join(" | "));
console.log(JSON.stringify(editor.stats()));
console.log(jobs.size);
=== tests
output | Saves only settled text and cleans up | Hello | Hello!\n{"saves":2,"lastDuration":5}\n0
expr | Keeps one pending job with the given delay | (()=>{const q=new Map();let id=0,delays=[];const out=[];const e=createAutosave(t=>out.push(t),{delay:250,schedule:(j,d)=>{delays.push(d);q.set(++id,j);return id;},cancel:h=>q.delete(h),now:()=>0});e.change("a");e.change("b");e.change("c");if(q.size!==1||delays.join()!=="250,250,250")return false;[...q.values()][0]();return out.join()==="c"&&e.stats().saves===1;})()
expr | Cancels a pending handle of zero | (()=>{const cancelled=[];let id=-1;const e=createAutosave(()=>{},{delay:1,schedule:()=>++id,cancel:h=>cancelled.push(h),now:()=>0});e.change("a");e.change("b");e.flush();return cancelled.join()==="0,1"&&e.stats().saves===1;})()
expr | Flush and close do nothing without pending work | (()=>{let calls=0,cancels=0;const e=createAutosave(()=>calls++,{delay:1,schedule:()=>1,cancel:()=>cancels++,now:()=>0});e.flush();e.close();return calls===0&&cancels===0&&JSON.stringify(e.stats())==='{"saves":0,"lastDuration":null}';})()
expr | Measures each save with the injected clock | (()=>{const ticks=[100,130,200,204];const e=createAutosave(()=>{},{delay:1,schedule:()=>1,cancel:()=>{},now:()=>ticks.shift()});e.change("x");e.flush();const first=e.stats().lastDuration;e.change("y");e.flush();return first===30&&e.stats().lastDuration===4&&e.stats().saves===2;})()
expr | Rejects changes after closing | (()=>{const e=createAutosave(()=>{},{delay:1,schedule:()=>1,cancel:()=>{},now:()=>0});e.close();try{e.change("late");return false;}catch(err){return err instanceof Error;}})()
