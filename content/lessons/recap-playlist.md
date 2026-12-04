---
title: Recap: Playlist
kind: mastery
---
=== theory
🎧 Quick recap: arrays are written with `[ ]`, indexes start at `0`, and `arr[arr.length - 1]` is the last item. Assign to an index to change an item (even in a `const` array). `push`/`pop` work on the end, `unshift`/`shift` on the start. `indexOf` finds a position, `includes` checks membership, and `join` turns the list into a string.
=== task
Build a game-night playlist. Starting from `playlist`, do these steps in order:

1. Add `"Victory Fanfare"` to the end.
2. Add `"Intro Jingle"` to the start.
3. Find the index of `"Boss Theme"` with `indexOf` and replace that item with `"Final Boss Theme"`.
4. If the playlist does **not** include `"Credits Roll"` (check with `includes`), add it to the end.

Then print:

```
Now playing: Intro Jingle
Last song: Credits Roll
5 songs
Intro Jingle -> Lo-fi Beats -> Final Boss Theme -> Victory Fanfare -> Credits Roll
```

Build each line from the array (index `0`, `length - 1`, `.length`, `join(" -> ")`) — don't type the song names into your `console.log` calls.
=== hint
`const bossIndex = playlist.indexOf("Boss Theme");` then `playlist[bossIndex] = "Final Boss Theme";`. For step 4: `if (!playlist.includes("Credits Roll")) { ... }`
=== starter
const playlist = ["Lo-fi Beats", "Boss Theme"];

// 1. Add "Victory Fanfare" to the end

// 2. Add "Intro Jingle" to the start

// 3. Replace "Boss Theme" with "Final Boss Theme" using indexOf

// 4. Add "Credits Roll" if it's missing

// Print the four lines

=== solution
const playlist = ["Lo-fi Beats", "Boss Theme"];

playlist.push("Victory Fanfare");
playlist.unshift("Intro Jingle");

const bossIndex = playlist.indexOf("Boss Theme");
playlist[bossIndex] = "Final Boss Theme";

if (!playlist.includes("Credits Roll")) {
  playlist.push("Credits Roll");
}

console.log(`Now playing: ${playlist[0]}`);
console.log(`Last song: ${playlist[playlist.length - 1]}`);
console.log(`${playlist.length} songs`);
console.log(playlist.join(" -> "));
=== tests
code | Uses indexOf and includes | /^(?=[\s\S]*\.indexOf\()(?=[\s\S]*\.includes\()/
code | Uses join | /\.join\(/
expr | Playlist has the right songs in order | playlist.join(',') === 'Intro Jingle,Lo-fi Beats,Final Boss Theme,Victory Fanfare,Credits Roll'
nocode | Doesn't hard-code the joined line | /console\.log\(\s*["'`]Intro Jingle ->/
output | Prints the playlist summary | Now playing: Intro Jingle\nLast song: Credits Roll\n5 songs\nIntro Jingle -> Lo-fi Beats -> Final Boss Theme -> Victory Fanfare -> Credits Roll
