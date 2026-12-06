---
title: Challenge: Leaderboard LINQ Query
kind: mastery
xp: 25
gems: 5
---
=== theory
Chain `Where`, `OrderByDescending`, `Take`, `Select`, and `Average` into a complete leaderboard report.
=== task
Given `players` (`record Player(string Name, int Xp, bool Banned)`):
1. Build `var topTwo = players.Where(p => !p.Banned).OrderByDescending(p => p.Xp).Take(2).Select(p => p.Name).ToList();`.
2. Compute `var avgValidXp = players.Where(p => !p.Banned).Average(p => p.Xp);`.
3. Print `string.Join(" > ", topTwo)` on line 1 and `$"Avg: {avgValidXp}"` on line 2.
=== hint
Filter out banned players (`!p.Banned`) BEFORE calling `OrderByDescending` and `Take(2)`.
=== starter
public record Player(string Name, int Xp, bool Banned);

var players = new List<Player> {
  new Player("Ada", 250, false),
  new Player("Cheater", 999, true),
  new Player("Sam", 150, false),
  new Player("Lin", 350, false),
};

// Compute topTwo and avgValidXp, then print
=== solution
public record Player(string Name, int Xp, bool Banned);

var players = new List<Player> {
  new Player("Ada", 250, false),
  new Player("Cheater", 999, true),
  new Player("Sam", 150, false),
  new Player("Lin", 350, false),
};

var topTwo = players.Where(p => !p.Banned).OrderByDescending(p => p.Xp).Take(2).Select(p => p.Name).ToList();
var avgValidXp = players.Where(p => !p.Banned).Average(p => p.Xp);

Console.WriteLine(string.Join(" > ", topTwo));
Console.WriteLine($"Avg: {avgValidXp}");
=== tests
output | Excludes banned player and prints top 2 + average 250 | Lin > Ada\nAvg: 250
expr | Top two contains Lin then Ada | JSON.stringify($var("topTwo")) === '["Lin","Ada"]' && $var("avgValidXp") === 250
