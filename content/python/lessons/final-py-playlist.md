---
title: Final: Playlist Engine
kind: mastery
xp: 40
gems: 10
---
=== theory
The roller rink's DJ booth needs a playlist engine. A playlist should behave like a real Python collection: `len()`, indexing, `in`, looping, and even `+` to glue two playlists together for a long night.

Special methods give you the collection behaviour. **Generators** give you lazy views of the songs: filtering by artist, or playing on repeat, without building big lists first. Everything you've learned about classes, properties and iterators comes together here.
=== task
The `Song` dataclass is in the starter. Write a class `Playlist`:

1. `__init__(self, name, songs=())` stores `name` and a **new list** made from `songs`.
2. `add(self, song)` appends a song.
3. `__len__` returns the number of songs, and `__getitem__(self, index)` returns the song at that index (negative indexes work too).
4. `__iter__` is a **generator** that yields each song in order.
5. `__contains__(self, title)` returns whether any song has that title.
6. `__add__(self, other)` returns a **new** `Playlist` named `<name> + <other name>` with this playlist's songs followed by the other's. Neither original changes.
7. A `duration` property returns the total length as `m:ss`, for example `14:07` or `1:05`.
8. `by_artist(self, artist)` is a generator that yields only that artist's songs.
9. `on_repeat(self, count)` is a generator that yields `count` songs, starting again from the first song when it runs out. An empty playlist yields nothing.

Then uncomment the program. Expected output:

```
Warm-up + Encore: 4 songs, 14:07
First: Sunrise Drive, last: Last Bus Home
True False
Nova Lane: ['Sunrise Drive', 'Low Tide']
Repeat: Sunrise Drive > Paper Kites > Low Tide > Last Bus Home > Sunrise Drive
Warm-up still has 3 songs
```
=== hint
For `m:ss`, use `total // 60` and `total % 60` with the `:02d` format spec. In `on_repeat`, `self.songs[i % len(self.songs)]` wraps around, and an early `return` handles the empty case.
=== starter
from dataclasses import dataclass


@dataclass
class Song:
    title: str
    artist: str
    seconds: int


# Write the Playlist class here


# The program (uncomment it when your class is ready)
# warmup = Playlist("Warm-up")
# warmup.add(Song("Sunrise Drive", "Nova Lane", 214))
# warmup.add(Song("Paper Kites", "The Lanterns", 187))
# warmup.add(Song("Low Tide", "Nova Lane", 245))
# encore = Playlist("Encore", [Song("Last Bus Home", "The Lanterns", 201)])
#
# night = warmup + encore
# print(f"{night.name}: {len(night)} songs, {night.duration}")
# print(f"First: {night[0].title}, last: {night[-1].title}")
# print("Low Tide" in night, "Thunder Road" in night)
# print("Nova Lane:", [song.title for song in night.by_artist("Nova Lane")])
# print("Repeat:", " > ".join(song.title for song in night.on_repeat(5)))
# print(f"Warm-up still has {len(warmup)} songs")
=== solution
from dataclasses import dataclass


@dataclass
class Song:
    title: str
    artist: str
    seconds: int


class Playlist:
    def __init__(self, name, songs=()):
        self.name = name
        self.songs = list(songs)

    def add(self, song):
        self.songs.append(song)

    def __len__(self):
        return len(self.songs)

    def __getitem__(self, index):
        return self.songs[index]

    def __iter__(self):
        for song in self.songs:
            yield song

    def __contains__(self, title):
        return any(song.title == title for song in self.songs)

    def __add__(self, other):
        return Playlist(f"{self.name} + {other.name}", self.songs + other.songs)

    @property
    def duration(self):
        total = sum(song.seconds for song in self.songs)
        return f"{total // 60}:{total % 60:02d}"

    def by_artist(self, artist):
        for song in self:
            if song.artist == artist:
                yield song

    def on_repeat(self, count):
        if not self.songs:
            return
        for i in range(count):
            yield self.songs[i % len(self.songs)]


warmup = Playlist("Warm-up")
warmup.add(Song("Sunrise Drive", "Nova Lane", 214))
warmup.add(Song("Paper Kites", "The Lanterns", 187))
warmup.add(Song("Low Tide", "Nova Lane", 245))
encore = Playlist("Encore", [Song("Last Bus Home", "The Lanterns", 201)])

night = warmup + encore
print(f"{night.name}: {len(night)} songs, {night.duration}")
print(f"First: {night[0].title}, last: {night[-1].title}")
print("Low Tide" in night, "Thunder Road" in night)
print("Nova Lane:", [song.title for song in night.by_artist("Nova Lane")])
print("Repeat:", " > ".join(song.title for song in night.on_repeat(5)))
print(f"Warm-up still has {len(warmup)} songs")
=== tests
output | Prints the playlist summary | Warm-up + Encore: 4 songs, 14:07\nFirst: Sunrise Drive, last: Last Bus Home\nTrue False\nNova Lane: ['Sunrise Drive', 'Low Tide']\nRepeat: Sunrise Drive > Paper Kites > Low Tide > Last Bus Home > Sunrise Drive\nWarm-up still has 3 songs
expr | len(), indexing, in and duration work on a new playlist | (lambda p: len(p) == 2 and p[1].title == "B" and p[-1].title == "B" and "A" in p and "Z" not in p and p.duration == "1:05")(Playlist("T", [Song("A", "x", 60), Song("B", "y", 5)]))
expr | + builds a new playlist and leaves both originals alone | (lambda a, b: (a + b).name == "A + B" and [s.title for s in a + b] == ["s", "t"] and len(a) == 1 and len(b) == 1)(Playlist("A", [Song("s", "x", 1)]), Playlist("B", [Song("t", "y", 2)]))
expr | __iter__, by_artist and on_repeat are generators | all(__import__("inspect").isgeneratorfunction(f) for f in (Playlist.__iter__, Playlist.by_artist, Playlist.on_repeat))
expr | on_repeat() wraps around and handles an empty playlist | [s.title for s in Playlist("T", [Song("A", "x", 1), Song("B", "x", 1)]).on_repeat(3)] == ["A", "B", "A"] and list(Playlist("E").on_repeat(4)) == []
expr | The playlist keeps its own copy of the songs | (lambda given: (Playlist("C", given).add(Song("n", "x", 1)), given == [])[-1])([])
