---
title: Destructure Arrays and Rest Items
kind: theory_practice
---
=== theory
Array destructuring extracts values by position: `const [first,second] = pair`. A rest element gathers the remaining items: `const [head,...tail] = values`. Defaults apply when a position is undefined. Unlike a reference assignment, the rest array is a new array, although object elements inside it are still shared.
=== task
Write splitHead(values) returning {head,tail}. head is the first value or null when undefined; tail is a new array of remaining values. Preserve a first value of zero.
=== hint
Use [head = null, ...tail] in a destructuring declaration.
=== starter
function splitHead(values){}
=== solution
function splitHead(values) {
    const [head = null, ...tail] = values;
    return { head, tail };
}
=== tests
expr | Splits and handles empty data | splitHead([0,2,3]).head===0&&splitHead([0,2,3]).tail.join()==="2,3"&&splitHead([]).head===null
expr | Does not alias the source array | (()=>{const a=[1,2],r=splitHead(a);r.tail.push(3);return a.length===2;})()

=== quiz
? What are `a` and `b`?
```js
const [a, b] = [10, 20, 30];
```
+ `10` and `20`
- `10` and `[20, 30]`
- `20` and `30`
> Array destructuring takes values by position. Extra items are ignored.

? What are `head` and `tail`?
```js
const [head, ...tail] = [1, 2, 3];
```
- `1` and `3`
+ `1` and `[ 2, 3 ]`
- `[ 1 ]` and `[ 2, 3 ]`
> The rest element gathers all remaining items into a new array.

? What is `x` after `const [x = 9] = [0];`?
+ `0`
- `9`
- `undefined`
> Defaults apply only when the position is `undefined`. `0` is a real value, so it is kept.

? What is `x` after `const [x = 9] = [null];`?
- `9`
+ `null`
- `undefined`
> `null` is not `undefined`, so the default is not used.

? After `const [first, ...rest] = list;`, which statement is true about `rest`?
- It is the same array as `list`
+ It is a new array, but object elements inside are still shared with `list`
- It contains deep copies of every element
> The rest array is new, but it holds the same element references.
