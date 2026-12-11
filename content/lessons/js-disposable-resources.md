---
title: Own and Release Resources
kind: theory_practice
---
=== theory
A resource owner should release listeners, timers, and subscriptions when it is no longer used. Cleanup must be idempotent and should attempt all registered disposers even if one fails. Reverse acquisition order is often useful when resources depend on earlier resources. Decide how cleanup errors are reported instead of silently dropping them.
=== task
Write createDisposables() with add(dispose) and close(). close runs registered functions in reverse order exactly once, collects thrown Errors, and returns them as an array. Later close returns []. Reject add after closing.
=== hint
Mark the owner closed before invoking cleanup functions, then catch failures individually.
=== starter
function createDisposables(){}
=== solution
function createDisposables() {
    const disposers = [];
    let closed = false;
    return { add(dispose) {
            if (closed)
                throw new Error("Closed");
            disposers.push(dispose);
        }, close() {
            if (closed)
                return [];
            closed = true;
            const errors = [];
            for (let i = disposers.length - 1; i >= 0; i--)
                try {
                    disposers[i]();
                }
                catch (e) {
                    errors.push(e);
                }
            return errors;
        } };
}
=== tests
expr | Disposes in reverse order despite a failure | (()=>{const d=createDisposables(),out=[],e=new Error("x");d.add(()=>out.push(1));d.add(()=>{out.push(2);throw e;});const errors=d.close();return out.join()==="2,1"&&errors[0]===e&&d.close().length===0;})()
expr | Rejects new resources after closing | (()=>{const d=createDisposables();d.close();try{d.add(()=>{});return false;}catch{return true;}})()
