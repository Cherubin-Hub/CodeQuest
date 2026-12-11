---
title: A Queue without Repeated Shifts
kind: theory_practice
---
=== theory
A stack removes the most recently added item; a queue removes the earliest. Repeated array.shift operations may move remaining elements. A queue can instead track a head index and clear consumed slots. Reset the backing array when it becomes empty so old references do not accumulate indefinitely.
=== task
Write `createQueue()` returning `enqueue(value)`, `dequeue()` (undefined when empty), and `size()`. Use a head index rather than shift. Values may include zero and undefined; size must still count them.
=== hint
Track a head index separately from items.length. Clear consumed slots and reset storage once the queue drains.
=== starter
function createQueue() {
  // Store items and the next unread index.
}
=== solution
function createQueue() {
    let items = [], head = 0;
    return { enqueue(value) {
            items.push(value);
        }, dequeue() {
            if (head === items.length)
                return undefined;
            const value = items[head];
            items[head++] = undefined;
            if (head === items.length) {
                items = [];
                head = 0;
            }
            return value;
        }, size() {
            return items.length - head;
        } };
}
=== tests
nocode | Avoids shifting the backing array | /[.]shift[(]/
expr | Preserves FIFO and counts falsy values | (()=>{const q=createQueue();q.enqueue(0);q.enqueue(undefined);q.enqueue(3);return q.size()===3&&q.dequeue()===0&&q.size()===2&&q.dequeue()===undefined&&q.dequeue()===3&&q.size()===0;})()
expr | Can be reused after draining | (()=>{const q=createQueue();q.enqueue(1);q.dequeue();q.enqueue(2);return q.dequeue()===2&&q.dequeue()===undefined;})()
=== quiz
? What does this print?
```js
const a = [1, 2, 3];
console.log(a.pop(), a.shift(), a);
```
- `1 3 [ 2 ]`
- `3 2 [ 1 ]`
+ `3 1 [ 2 ]`
> `pop` removes the last item (stack order), `shift` removes the first (queue order).

? Why avoid `shift` in a busy queue?
- It returns items in the wrong order
+ It may move every remaining element on each call
- It does not work on arrays with `undefined`
> Removing from the front can reindex the whole array. A head index just moves a pointer.

? The backing array has 5 slots and `head` is `2`. How many values are still queued?
- `2`
- `5`
+ `3`
> The queued values sit from index `head` to the end, so the size is `items.length - head`.

? Why can't `dequeue` check emptiness with `if (!items[head])`?
+ `0` and `undefined` are valid queued values
- `items[head]` throws when out of range
- It works, but is slower
> A falsy check confuses real falsy values with "nothing left". Compare the head with the length instead.

? Why reset the backing array once the queue drains?
+ So consumed slots and old references don't pile up forever
- `push` stops working after many dequeues
- To change the queue into a stack
> Without a reset, the array keeps growing as items pass through, even though the queue is empty.
