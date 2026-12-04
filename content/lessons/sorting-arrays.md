---
title: Sorting Arrays
kind: theory_practice
---
=== theory
`sort()` puts an array in order — and it **changes the original array** (it sorts "in place"). For lowercase strings it works just as you'd expect:

```js
const crew = ["zed", "ivy", "max"];
crew.sort();
console.log(crew); // [ 'ivy', 'max', 'zed' ]
```

Numbers are a trap! By default `sort` compares items **as text**, so `"100"` comes before `"9"` (just like "apple" before "b"):

```js
const nums = [9, 100, 25];
nums.sort();                // [ 100, 25, 9 ]  😬
nums.sort((a, b) => a - b); // [ 9, 25, 100 ] ✅
```

The **compare function** `(a, b) => a - b` returns a negative number when `a` should come first, a positive one when `b` should, and `0` when they're equal. Use `b - a` for largest-first.

`reverse()` flips the order of an array — also in place.
=== task
1. Sort `names` alphabetically and print it.
2. Sort `times` from smallest to largest using a compare function, and print it.
3. Reverse `times` (slowest first) and print it.

Expected output:

```
[ 'byte', 'echo', 'nova', 'pixel' ]
[ 7, 19, 42, 105 ]
[ 105, 42, 19, 7 ]
```
=== hint
`times.sort((a, b) => a - b);` then `times.reverse();`
=== starter
const names = ["pixel", "byte", "nova", "echo"];
const times = [42, 7, 105, 19];

// 1. Sort names and print them

// 2. Sort times numerically and print them

// 3. Reverse times and print them

=== solution
const names = ["pixel", "byte", "nova", "echo"];
const times = [42, 7, 105, 19];

names.sort();
console.log(names);

times.sort((a, b) => a - b);
console.log(times);

times.reverse();
console.log(times);
=== tests
code | Uses a numeric compare function | /sort\(\s*\(?\s*(\w+)\s*,\s*(\w+)\s*\)?\s*=>\s*\{?\s*(return\s+)?\1\s*-\s*\2/
code | Uses reverse | /\.reverse\(\)/
expr | names is sorted | names.join(',') === 'byte,echo,nova,pixel'
expr | times ends slowest first | times.join(',') === '105,42,19,7'
output | Prints all three arrays | [ 'byte', 'echo', 'nova', 'pixel' ]\n[ 7, 19, 42, 105 ]\n[ 105, 42, 19, 7 ]
