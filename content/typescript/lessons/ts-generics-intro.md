---
title: Your First Generic Function
kind: theory_practice
---
=== theory
Say you want a helper that returns the last item of any array: numbers, names, high scores. Typing it with `any` works, but the result is `any` too, and TypeScript stops checking it.

A **generic** function takes a type as a parameter, written in angle brackets:

```ts
function lastItem<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}

const lastScore = lastItem([120, 340, 95]);    // number | undefined
const lastName = lastItem(["Kai", "Rumi"]);    // string | undefined
```

`T` is a placeholder. Each time you call the function, TypeScript looks at the argument, **infers** what `T` is, and fills it in everywhere: give it a `number[]` and you get a number back. You can also write the type yourself: `lastItem<string>(names)`.

One function, many types, and nothing is lost along the way.
=== task
`repeatItem` builds an array that holds `item` the given number of `times`, but it uses `any`, so its result isn't checked.

Make it generic: `repeatItem<T>(item: T, times: number): T[]`. Don't use `any` anywhere.

The program should print:
`[ 'star', 'star', 'star' ]`
`[ 7, 7 ]`
=== hint
Replace both `any`s with `T`, and add `<T>` right after the function name. The `result` array becomes `T[]` too.
=== starter
function repeatItem(item: any, times: number): any[] {
  const result: any[] = [];
  for (let i = 0; i < times; i++) {
    result.push(item);
  }
  return result;
}

console.log(repeatItem("star", 3));
console.log(repeatItem(7, 2));
=== solution
function repeatItem<T>(item: T, times: number): T[] {
  const result: T[] = [];
  for (let i = 0; i < times; i++) {
    result.push(item);
  }
  return result;
}

console.log(repeatItem("star", 3));
console.log(repeatItem(7, 2));
=== tests
output | Prints both arrays | [ 'star', 'star', 'star' ]\n[ 7, 7 ]
code | Declares a type parameter T | /repeatItem\s*<\s*T\s*>/
nocode | Doesn't use any | /\bany\b/
typeok | Repeating numbers gives number[] | const xs: number[] = repeatItem(5, 2);
typeerror | Repeating numbers doesn't give string[] | const ys: string[] = repeatItem(5, 2);
