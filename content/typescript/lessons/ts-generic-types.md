---
title: Generic Types
kind: theory_practice
---
=== theory
Types and interfaces can take type parameters too. Think of them as templates you fill in:

```ts
interface Crate<T> {
  label: string;
  contents: T;
}

const apples: Crate<number> = { label: "Apples", contents: 40 };
const notes: Crate<string[]> = { label: "Notes", contents: ["hi"] };
```

`Crate<number>` and `Crate<string[]>` share one definition but hold different contents. For types (unlike functions), you usually write the type argument yourself.

A popular generic type describes "it worked, or it didn't". It combines a type parameter with a discriminated union:

```ts
type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };
```

Check `outcome.ok` and TypeScript narrows to the right branch: `value` on success, `error` on failure.
=== task
1. Make `Result` generic: `type Result<T> = { ok: true; value: T } | { ok: false; error: string };` (no `any`).
2. Change `parseLevel` to return `Result<number>`.
3. Make `showResult` generic: `showResult<T>(result: Result<T>): string`.

The program should print:
`OK: 12`
`Error: "abc" is not a level`
=== hint
Replace `value: any` with `value: T` and add `<T>` after `Result`. Then use `Result<number>` and `Result<T>` where the type is used.
=== starter
// Make Result generic
type Result = { ok: true; value: any } | { ok: false; error: string };

function parseLevel(input: string): Result {
  const level = Number(input);
  if (input.trim() === "" || !Number.isInteger(level)) {
    return { ok: false, error: `"${input}" is not a level` };
  }
  return { ok: true, value: level };
}

function showResult(result: Result): string {
  if (result.ok) {
    return `OK: ${result.value}`;
  }
  return `Error: ${result.error}`;
}

console.log(showResult(parseLevel("12")));
console.log(showResult(parseLevel("abc")));
=== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parseLevel(input: string): Result<number> {
  const level = Number(input);
  if (input.trim() === "" || !Number.isInteger(level)) {
    return { ok: false, error: `"${input}" is not a level` };
  }
  return { ok: true, value: level };
}

function showResult<T>(result: Result<T>): string {
  if (result.ok) {
    return `OK: ${result.value}`;
  }
  return `Error: ${result.error}`;
}

console.log(showResult(parseLevel("12")));
console.log(showResult(parseLevel("abc")));
=== tests
output | Prints both results | OK: 12\nError: "abc" is not a level
code | Result has a type parameter | /type\s+Result\s*<\s*T\s*>/
typeok | Result works with strings | const r: Result<string> = { ok: true, value: "hi" };
typeerror | Result<number> needs a number value | const r2: Result<number> = { ok: true, value: "hi" };
typeerror | parseLevel returns Result<number> | const r3: Result<string> = parseLevel("5");
