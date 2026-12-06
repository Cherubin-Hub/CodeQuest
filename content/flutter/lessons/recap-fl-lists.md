---
title: Recap: Playlist Directory
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine a custom `StatelessWidget`, `ListView.builder`, `Card`, `ListTile`, `CircleAvatar`, and `Chip` into a clean **Playlist Directory**.
=== task
Build the app using two widgets:
1. `TrackTile` (`StatelessWidget`) taking `required this.title`, `required this.artist`, and `required this.duration`, returning a `Card` with a `ListTile`:
   - `leading: CircleAvatar(child: Icon(Icons.star))`
   - `title: Text(title)`
   - `subtitle: Text(artist)`
   - `trailing: Chip(label: Text(duration))`
2. `PlaylistScreen` (`StatelessWidget`) holding a list of 3 track maps (`title`, `artist`, `duration`), rendering `Scaffold(appBar: AppBar(title: Text('Focus Mix')), body: ListView.builder(...))` that returns a `TrackTile` per track:
   - `'Night Drive'` by `'Synthwave'` (`'3:40'`)
   - `'Rainy Lo-Fi'` by `'Chillhop'` (`'2:55'`)
   - `'Deep Focus'` by `'Ambient Lab'` (`'4:15'`)
=== hint
Define `class TrackTile extends StatelessWidget` with `final String title; final String artist; final String duration;` and pass `TrackTile(title: item['title']!, ...)` inside `ListView.builder`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: PlaylistScreen()));
}

class PlaylistScreen extends StatelessWidget {
  const PlaylistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final tracks = [
      {'title': 'Night Drive', 'artist': 'Synthwave', 'duration': '3:40'},
      {'title': 'Rainy Lo-Fi', 'artist': 'Chillhop', 'duration': '2:55'},
      {'title': 'Deep Focus', 'artist': 'Ambient Lab', 'duration': '4:15'},
    ];

    return Scaffold(
      appBar: AppBar(title: Text('Focus Mix')),
      // Render ListView.builder returning TrackTile widgets
      body: SizedBox(),
    );
  }
}

// Define TrackTile extends StatelessWidget here
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: PlaylistScreen()));
}

class PlaylistScreen extends StatelessWidget {
  const PlaylistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final tracks = [
      {'title': 'Night Drive', 'artist': 'Synthwave', 'duration': '3:40'},
      {'title': 'Rainy Lo-Fi', 'artist': 'Chillhop', 'duration': '2:55'},
      {'title': 'Deep Focus', 'artist': 'Ambient Lab', 'duration': '4:15'},
    ];

    return Scaffold(
      appBar: AppBar(title: Text('Focus Mix')),
      body: ListView.builder(
        itemCount: tracks.length,
        itemBuilder: (context, index) {
          final track = tracks[index];
          return TrackTile(
            title: track['title']!,
            artist: track['artist']!,
            duration: track['duration']!,
          );
        },
      ),
    );
  }
}

class TrackTile extends StatelessWidget {
  final String title;
  final String artist;
  final String duration;

  const TrackTile({
    super.key,
    required this.title,
    required this.artist,
    required this.duration,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: CircleAvatar(child: Icon(Icons.star)),
        title: Text(title),
        subtitle: Text(artist),
        trailing: Chip(label: Text(duration)),
      ),
    );
  }
}
=== tests
expr | Renders 3 Card/ListTile track rows | $els("[data-widget='Card']").length === 3 && $els("[data-widget='ListTile']").length === 3
expr | Displays all three tracks, artists, and durations | $text().includes("Night Drive") && $text().includes("Synthwave") && $text().includes("3:40") && $text().includes("Deep Focus") && $text().includes("4:15")
code | Uses TrackTile StatelessWidget and ListView.builder | /class\s+TrackTile\s+extends\s+StatelessWidget/
code | Uses ListView.builder | /ListView\.builder\(/
