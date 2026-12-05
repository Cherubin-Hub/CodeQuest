---
title: Implementing Interfaces
kind: theory_practice
---
=== theory
An interface can describe what a class must offer. Write `implements` after the class name, and TypeScript checks that the class really has every property and method, with the right types:

```ts
interface Glowing {
  color: string;
  glow(): string;
}

class Firefly implements Glowing {
  constructor(public color: string) {}

  glow(): string {
    return `A ${this.color} flicker`;
  }
}

class Pebble implements Glowing { // ✗ Class 'Pebble' incorrectly implements interface 'Glowing'
  color = "grey";
}
```

A class can implement several interfaces: `class Lantern implements Glowing, Portable`. The payoff: any function that takes a `Glowing` accepts a `Firefly` or a `Lantern`.

You may also meet **abstract classes** (`abstract class Light`): base classes that can't be created with `new` and can leave methods for subclasses to fill in. Interfaces cover most everyday needs, so we'll stick with them.
=== task
Both media classes should be usable as a `Playable`:

- Make `Song` and `Podcast` both `implements Playable`.
- Give `Podcast` a `play(): string` method that returns `Now streaming: <title>, episode <episode>`.

The program should print:
`Now playing: Midnight Run by Lumen`
`Now streaming: Space Chat, episode 12`
=== hint
Add `implements Playable` after each class name. The error at the bottom disappears once `Podcast` has a `play()` method.
=== starter
interface Playable {
  title: string;
  play(): string;
}

class Song {
  constructor(public title: string, public artist: string) {}

  play(): string {
    return `Now playing: ${this.title} by ${this.artist}`;
  }
}

class Podcast {
  constructor(public title: string, public episode: number) {}

  // Add play() here
}

function playAll(items: Playable[]): void {
  for (const item of items) {
    console.log(item.play());
  }
}

playAll([new Song("Midnight Run", "Lumen"), new Podcast("Space Chat", 12)]);
=== solution
interface Playable {
  title: string;
  play(): string;
}

class Song implements Playable {
  constructor(public title: string, public artist: string) {}

  play(): string {
    return `Now playing: ${this.title} by ${this.artist}`;
  }
}

class Podcast implements Playable {
  constructor(public title: string, public episode: number) {}

  play(): string {
    return `Now streaming: ${this.title}, episode ${this.episode}`;
  }
}

function playAll(items: Playable[]): void {
  for (const item of items) {
    console.log(item.play());
  }
}

playAll([new Song("Midnight Run", "Lumen"), new Podcast("Space Chat", 12)]);
=== tests
output | Plays the song and the podcast | Now playing: Midnight Run by Lumen\nNow streaming: Space Chat, episode 12
code | Song implements Playable | /class\s+Song\s+implements\s+Playable\b/
code | Podcast implements Playable | /class\s+Podcast\s+implements\s+Playable\b/
typeok | A Podcast fits where a Playable is expected | const show: Playable = new Podcast("Deep Sea", 3);
typeerror | The episode must be a number | new Podcast("Deep Sea", "three");
