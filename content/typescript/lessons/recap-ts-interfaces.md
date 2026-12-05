---
title: Recap: Interfaces
kind: mastery
---
=== theory
Quick recap of the chapter:

- `interface Song { title: string; }` names an object shape, just like a type alias.
- `interface B extends A { ... }` takes `A`'s properties and adds more. A `B` fits anywhere an `A` is expected.
- `A & B` (an intersection) combines shapes on the spot.
- `{ [key: string]: number }` (an index signature) allows any key, as long as the value has the right type.

Time to put them together in a playlist app.
=== task
Write the types for this playlist app (the function bodies and data are already there):

- `interface Song` with `title` (`string`) and `seconds` (`number`).
- `interface Playlist` with `name` (`string`) and `songs` (`Song[]`).
- `interface SharedPlaylist` that **extends** `Playlist` and adds `owner` (`string`).
- `interface PlayCounts` with an index signature: any `string` key maps to a `number`.

Then add the annotations: `totalSeconds(list: Playlist): number`, `describe(list: SharedPlaylist): string`, `mostPlayed(counts: PlayCounts): string`, `roadTrip: SharedPlaylist` and `plays: PlayCounts`. The program should print:

`Road Trip by Juno: 3 songs, 545 seconds`
`Most played: Desert Lights`
=== hint
Start with `Song`, then `Playlist` (it uses `Song[]`), then `interface SharedPlaylist extends Playlist { owner: string; }`.
=== starter
// Declare Song, Playlist, SharedPlaylist and PlayCounts here


// Add the parameter and return types
function totalSeconds(list) {
  return list.songs.reduce((sum, song) => sum + song.seconds, 0);
}

function describe(list) {
  return `${list.name} by ${list.owner}: ${list.songs.length} songs, ${totalSeconds(list)} seconds`;
}

function mostPlayed(counts) {
  let best = "";
  let max = -1;
  for (const title in counts) {
    if (counts[title] > max) {
      max = counts[title];
      best = title;
    }
  }
  return best;
}

const roadTrip = {
  name: "Road Trip",
  owner: "Juno",
  songs: [
    { title: "Open Highway", seconds: 210 },
    { title: "Desert Lights", seconds: 185 },
    { title: "Gas Station Tacos", seconds: 150 },
  ],
};

const plays = { "Open Highway": 12, "Desert Lights": 30, "Gas Station Tacos": 7 };

console.log(describe(roadTrip));
console.log(`Most played: ${mostPlayed(plays)}`);
=== solution
interface Song {
  title: string;
  seconds: number;
}

interface Playlist {
  name: string;
  songs: Song[];
}

interface SharedPlaylist extends Playlist {
  owner: string;
}

interface PlayCounts {
  [title: string]: number;
}

function totalSeconds(list: Playlist): number {
  return list.songs.reduce((sum, song) => sum + song.seconds, 0);
}

function describe(list: SharedPlaylist): string {
  return `${list.name} by ${list.owner}: ${list.songs.length} songs, ${totalSeconds(list)} seconds`;
}

function mostPlayed(counts: PlayCounts): string {
  let best = "";
  let max = -1;
  for (const title in counts) {
    if (counts[title] > max) {
      max = counts[title];
      best = title;
    }
  }
  return best;
}

const roadTrip: SharedPlaylist = {
  name: "Road Trip",
  owner: "Juno",
  songs: [
    { title: "Open Highway", seconds: 210 },
    { title: "Desert Lights", seconds: 185 },
    { title: "Gas Station Tacos", seconds: 150 },
  ],
};

const plays: PlayCounts = { "Open Highway": 12, "Desert Lights": 30, "Gas Station Tacos": 7 };

console.log(describe(roadTrip));
console.log(`Most played: ${mostPlayed(plays)}`);
=== tests
output | Prints the playlist summary | Road Trip by Juno: 3 songs, 545 seconds\nMost played: Desert Lights
code | SharedPlaylist extends Playlist | /interface\s+SharedPlaylist\s+extends\s+Playlist\b/
code | PlayCounts has a string-to-number index signature | /interface\s+PlayCounts\s*\{\s*\[\s*\w+\s*:\s*string\s*\]\s*:\s*number/
typeerror | describe needs a playlist with an owner | describe({ name: "Chill", songs: [] });
typeerror | Song lengths must be numbers | totalSeconds({ name: "Chill", songs: [{ title: "Rain", seconds: "200" }] });
