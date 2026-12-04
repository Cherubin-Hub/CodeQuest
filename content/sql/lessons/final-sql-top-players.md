---
title: Final: Top Players
kind: mastery
xp: 40
gems: 10
---
=== theory
The Pixel Cup season is over and the organisers need a leaderboard! Player details live in one table and match results in another, so you'll need everything from the course: a join to connect them, `GROUP BY` to total each player's matches, and `ORDER BY` with `LIMIT` to crown the winners.

- `players` has one row per player (`id`, `username`, `country`).
- `matches` has one row per match played, with `player_id` pointing at `players.id`, the `points` scored and `won` (`1` for a win, `0` for a loss).

Watch out for ties: when two players have the same total, the task tells you how to break it.
=== task
Build the top 3 leaderboard. For each player, show four columns, in this order:

1. `username`
2. the number of matches they played, named `matches`
3. the number of matches they won, named `wins`
4. their total points, named `total_points`

Sort by `total_points` from highest to lowest. If two players have the same total, put them in alphabetical order by `username`. Show only the top 3 rows.
=== hint
Join `players AS p` to `matches AS m` ON `m.player_id = p.id`, `GROUP BY p.id, p.username`, use `SUM(m.won)` for wins, then `ORDER BY total_points DESC, username` and `LIMIT 3`.
=== starter
-- Build the Pixel Cup top 3
=== solution
SELECT p.username,
       COUNT(*) AS matches,
       SUM(m.won) AS wins,
       SUM(m.points) AS total_points
FROM players AS p
JOIN matches AS m ON m.player_id = p.id
GROUP BY p.id, p.username
ORDER BY total_points DESC, p.username
LIMIT 3;
=== setup
CREATE TABLE players (id INTEGER PRIMARY KEY, username TEXT, country TEXT);
INSERT INTO players (id, username, country) VALUES
  (1, 'Ember', 'BR'),
  (2, 'Volt', 'JP'),
  (3, 'Sable', 'CA'),
  (4, 'Mira', 'IN'),
  (5, 'Ozzy', 'NZ'),
  (6, 'Tango', 'DE');
CREATE TABLE matches (id INTEGER PRIMARY KEY, player_id INTEGER, points INTEGER, won INTEGER);
INSERT INTO matches (player_id, points, won) VALUES
  (1, 120, 1),
  (2, 200, 1),
  (3, 60, 0),
  (4, 300, 1),
  (1, 80, 0),
  (6, 100, 1),
  (3, 110, 1),
  (2, 90, 0),
  (3, 70, 0),
  (1, 150, 1),
  (4, 40, 0),
  (6, 95, 1),
  (3, 50, 0);
=== tests
code | Uses a JOIN | /\bjoin\b/i
code | Uses GROUP BY | /group\s+by/i
code | Uses LIMIT | /\blimit\b/i
result | Shows the correct top 3, ties broken by name | SELECT p.username, COUNT(*), SUM(m.won), SUM(m.points) AS t FROM players p JOIN matches m ON m.player_id = p.id GROUP BY p.id ORDER BY t DESC, p.username LIMIT 3;
columns | Names the columns username, matches, wins, total_points | username, matches, wins, total_points
