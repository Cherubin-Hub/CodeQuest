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
=== quiz
? What does `for...of` call to start a traversal?
- `obj.next()`
- `Object.values(obj)`
+ `obj[Symbol.iterator]()`
> `for...of` asks the object for an iterator, then calls that iterator's `next()`.

? What does an iterator's `next()` return?
- The next value, or `undefined` at the end
+ An object `{ value, done }`
- An array `[value, done]`
> `done: true` marks completion; otherwise `value` holds the next item.

? What does this print?
```js
const it = [1, 2][Symbol.iterator]();
console.log([...it].length, [...it].length);
```
- `2 2`
+ `2 0`
- `0 0`
> An iterator is consumed as you read it. The second spread finds it already done.

? What does this print?
```js
const pair = {
  *[Symbol.iterator]() {
    yield "a";
    yield "b";
  },
};
console.log([...pair].join(), [...pair].join());
```
- `a,b`
- `a,b` and then an empty string
+ `a,b a,b`
> Each spread calls the generator method again and gets a fresh iterator.

? Why should `Symbol.iterator` return a new iterator every time?
- It makes `next()` faster
- `for...of` throws if the same iterator is returned
+ So a second traversal starts over instead of finding the first one exhausted
> Returning one shared iterator would make the object usable only once.
