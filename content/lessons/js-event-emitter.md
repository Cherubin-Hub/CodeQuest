---
title: Build an Event Subscription API
kind: mastery
---
=== theory
An event emitter decouples a producer from its listeners. on returns an unsubscribe function, giving callers control over cleanup. Snapshot the listeners at the beginning of emit so subscriptions changed by one listener affect the next emit rather than unpredictably changing the current delivery. This contract is a design choice, so document it.
=== task
Write `createEmitter()` with `on(event,listener)` returning an idempotent unsubscribe function and `emit(event,value)`. Deliver once per distinct listener in registration order using a snapshot. Removing a listener during emission affects the next emission only. Listener errors may propagate.
=== hint
Store a Set for each event. Iterate an array copy of that Set so removal during delivery affects the next emit.
=== starter
function createEmitter() {
  // Map event names to listener sets.
}
=== solution
function createEmitter() {
    const events = new Map();
    return { on(event, listener) {
            if (!events.has(event))
                events.set(event, new Set());
            const set = events.get(event);
            set.add(listener);
            return () => {
                set.delete(listener);
            };
        }, emit(event, value) {
            for (const listener of [...(events.get(event) ?? [])])
                listener(value);
        } };
}
=== tests
expr | Delivers and unsubscribes | (()=>{const e=createEmitter(),out=[];const off=e.on("x",v=>out.push(v));e.emit("x",1);off();off();e.emit("x",2);e.emit("missing",3);return out.join()==="1";})()
expr | Uses snapshot delivery | (()=>{const e=createEmitter(),out=[];let off;e.on("x",()=>{out.push("a");off();});off=e.on("x",()=>out.push("b"));e.emit("x");e.emit("x");return out.join()==="a,b,a";})()
