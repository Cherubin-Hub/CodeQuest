---
title: Tournament Leaderboard
kind: mastery
---
=== theory
🏆 **The tournament just ended!** The organisers need a leaderboard of qualified players and a few quick stats about the whole team list.

Chain `filter`, `map`, `reduce`, `find`/`some`/`every` and a safe sort, without changing the original array.
=== task
Each player is `{ name, score, active }`.

Write two functions:

- `leaderboard(players, minScore)` — keep only **active** players with `score >= minScore`, sort them by score (highest first, ties by name A→Z) and return strings like `"Ana: 95"`. Don't change `players`.
- `teamStats(players)` — return `{ total, hasPerfect, allActive, firstInactive }`: the sum of all scores (`0` for none), whether any score is `100`, whether the list is **nonempty** and every player is active, and the name of the first inactive player (or `null`).

Then print:

```js
const players = [
  { name: "Kai", score: 80, active: true },
  { name: "Ana", score: 95, active: true },
  { name: "Bo", score: 95, active: true },
  { name: "Lee", score: 100, active: false },
  { name: "Mo", score: 40, active: true },
];
console.log(leaderboard(players, 50).join(" | "));
console.log(teamStats(players));
```

Expected output:

```
Ana: 95 | Bo: 95 | Kai: 80
{ total: 410, hasPerfect: true, allActive: false, firstInactive: 'Lee' }
```
=== hint
Filter first, then copy-and-sort, then map to text. For `firstInactive`, `find` returns a whole player (or `undefined`), so read its name with `?.` and fall back with `?? null`.
=== starter
function leaderboard(players, minScore) {
  // Your code here
}

function teamStats(players) {
  // Your code here
}

const players = [
  { name: "Kai", score: 80, active: true },
  { name: "Ana", score: 95, active: true },
  { name: "Bo", score: 95, active: true },
  { name: "Lee", score: 100, active: false },
  { name: "Mo", score: 40, active: true },
];
console.log(leaderboard(players, 50).join(" | "));
console.log(teamStats(players));
=== solution
function leaderboard(players, minScore) {
    return players
        .filter(p => p.active && p.score >= minScore)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
        .map(p => `${p.name}: ${p.score}`);
}

function teamStats(players) {
    return {
        total: players.reduce((sum, p) => sum + p.score, 0),
        hasPerfect: players.some(p => p.score === 100),
        allActive: players.length > 0 && players.every(p => p.active),
        firstInactive: players.find(p => !p.active)?.name ?? null,
    };
}

const players = [
  { name: "Kai", score: 80, active: true },
  { name: "Ana", score: 95, active: true },
  { name: "Bo", score: 95, active: true },
  { name: "Lee", score: 100, active: false },
  { name: "Mo", score: 40, active: true },
];
console.log(leaderboard(players, 50).join(" | "));
console.log(teamStats(players));
=== tests
output | Prints the leaderboard and stats | Ana: 95 | Bo: 95 | Kai: 80\n{ total: 410, hasPerfect: true, allActive: false, firstInactive: 'Lee' }
expr | Includes the boundary and skips inactive players | leaderboard([{name:"Z",score:50,active:true},{name:"Y",score:49,active:true},{name:"X",score:90,active:false}],50).join()==="Z: 50"
expr | Breaks ties by name | leaderboard([{name:"Cy",score:7,active:true},{name:"Al",score:7,active:true},{name:"Bo",score:9,active:true}],0).join()==="Bo: 9,Al: 7,Cy: 7"
expr | Does not change the input order | (()=>{const a=[{name:"B",score:1,active:true},{name:"A",score:3,active:true}];leaderboard(a,0);return a[0].name==="B"&&leaderboard([],0).length===0;})()
expr | Computes stats for an empty list | (()=>{const s=teamStats([]);return s.total===0&&s.hasPerfect===false&&s.allActive===false&&s.firstInactive===null;})()
expr | Computes stats for an all-active list | (()=>{const s=teamStats([{name:"A",score:30,active:true},{name:"B",score:12,active:true}]);return s.total===42&&!s.hasPerfect&&s.allActive&&s.firstInactive===null;})()
code | Uses filter and map | /\.filter\([\s\S]*\.map\(|\.map\([\s\S]*\.filter\(/
