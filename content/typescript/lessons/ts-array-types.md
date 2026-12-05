---
title: Array Types
kind: theory_practice
---
=== theory
An array type is the element type followed by `[]`:

```ts
const levels: number[] = [1, 2, 3];
const badges: string[] = ["Speedy", "Collector"];
badges.push(10); // ✗ Argument of type 'number' is not assignable to parameter of type 'string'.
```

Every element must match, and TypeScript checks everything you add later too.

You may also see `Array<number>`. It means exactly the same as `number[]`, just written differently. Pick whichever reads better to you.

Annotations matter most for arrays that **start empty**. With `const list = [];` TypeScript can't tell what will go in, so it lets anything in. Writing `const list: string[] = [];` locks the contents to strings from the very first line.
=== task
Build a playlist:

1. Declare `songs` as an empty `string[]`. The starter already pushes three songs into it.
2. Annotate `durations` with the `Array<number>` syntax.

The program should print:
```
Night Drive, Sunburst, Low Tide
3 songs, 635 seconds
```
=== hint
`const songs: string[] = [];` and `const durations: Array<number> = [...]`.
=== starter
// Give songs a type: an empty array of strings
const songs = [];
songs.push("Night Drive");
songs.push("Sunburst");
songs.push("Low Tide");

// Annotate durations using Array<number>
const durations = [210, 185, 240];

const totalSeconds = durations.reduce((sum, d) => sum + d, 0);
console.log(songs.join(", "));
console.log(`${songs.length} songs, ${totalSeconds} seconds`);
=== solution
const songs: string[] = [];
songs.push("Night Drive");
songs.push("Sunburst");
songs.push("Low Tide");

const durations: Array<number> = [210, 185, 240];

const totalSeconds = durations.reduce((sum, d) => sum + d, 0);
console.log(songs.join(", "));
console.log(`${songs.length} songs, ${totalSeconds} seconds`);
=== tests
output | Prints the playlist | Night Drive, Sunburst, Low Tide\n3 songs, 635 seconds
code | songs is a string[] | /songs\s*:\s*string\[\]/
code | durations uses Array<number> | /durations\s*:\s*Array<number>/
typeerror | songs only accepts strings | songs.push(42);
