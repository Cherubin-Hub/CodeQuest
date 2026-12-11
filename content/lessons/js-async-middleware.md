---
title: Compose Async Middleware
kind: theory_practice
---
=== theory
Middleware wraps the operation downstream: code before await next() runs outward-to-inward, and code after it runs inward-to-outward. Middleware can short-circuit by not calling next. Guard against multiple next calls, which otherwise repeat side effects. Each execution needs its own dispatch state so concurrent runs cannot corrupt one another.
=== task
Write `compose(middleware)` returning async `run(context)`. Each middleware receives `(context,next)`. Preserve wrapping order, support short-circuiting, propagate errors, and reject with Error when the same middleware calls next more than once. An empty chain resolves without work.
=== hint
Return a run function with its own last-dispatched index. Reject dispatch indices that have already been entered.
=== starter
function compose(middleware) {
  // Each run owns its dispatch index.
}
=== solution
function compose(middleware) {
    return async (context) => {
        let index = -1;
        async function dispatch(i) {
            if (i <= index)
                throw new Error("next called twice");
            index = i;
            const fn = middleware[i];
            if (fn)
                return await fn(context, () => dispatch(i + 1));
        }
        return dispatch(0);
    };
}
=== tests
expr | Wraps in the correct order | await (async()=>{const out=[];await compose([async(c,next)=>{c.push("a+");await next();c.push("a-");},async c=>c.push("b")])(out);return out.join()==="a+,b,a-";})()
expr | Allows short-circuiting | await (async()=>{let called=false;await compose([async()=>{},async()=>{called=true;}])({});return !called;})()
expr | Rejects duplicate next calls | await (async()=>{try{await compose([async(c,next)=>{await next();await next();}])({});return false;}catch(e){return e instanceof Error;}})()
expr | Runs independently | await (async()=>{const run=compose([async(c,next)=>{c.push(1);await next();},async c=>c.push(2)]),a=[],b=[];await Promise.all([run(a),run(b)]);return a.join()==="1,2"&&b.join()==="1,2";})()
