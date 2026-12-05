---
title: Final: Log Analyzer
kind: mastery
xp: 40
gems: 10
---
=== theory
The bakery's ovens and mixers write a log file all night long, and the head baker wants a quick morning summary. Build a script that reads the log, counts each level, writes a JSON report and prints a short summary. Files, strings, arrays and JSON: everything you have practised comes together here.
=== task
`logs/bakery.log` has one entry per line in the form `<timestamp> <LEVEL> <message>`, for example `2026-11-02T08:15:40Z WARN Flour stock low`. Some lines are blank: skip them.

1. Read the file (any `node:fs` API) and keep the non-blank lines.
2. Count the lines per level, starting from `{ INFO: 0, WARN: 0, ERROR: 0 }`.
3. Collect the **message** of every `ERROR` line (everything after the level, spaces included).
4. Write `report.json` as `JSON.stringify(report, null, 2)` where `report` is `{ "total": <entries>, "levels": { "INFO": n, "WARN": n, "ERROR": n }, "errors": [ ...messages ] }`.
5. Print exactly:
```
Analyzed 8 log lines
INFO: 4
WARN: 2
ERROR: 2
Report saved to report.json
```
(the numbers come from your counts).
=== hint
`const [time, level, ...words] = line.split(" ");` then `words.join(" ")` is the message.
=== setup
==> logs/bakery.log <==
2026-11-02T04:00:01Z INFO Oven preheated to 220C
2026-11-02T04:03:12Z INFO First batch of sourdough started
2026-11-02T04:15:40Z WARN Flour stock low

2026-11-02T04:20:05Z ERROR Mixer motor stalled
2026-11-02T04:21:00Z INFO Mixer restarted
2026-11-02T04:45:33Z WARN Oven temperature drifting

2026-11-02T05:02:10Z ERROR Proofing cabinet door left open
2026-11-02T05:10:00Z INFO Batch complete
=== starter
import fs from "node:fs";

const LOG_FILE = "logs/bakery.log";

// Read the log, count the levels, write report.json and print the summary
=== solution
import fs from "node:fs";

const LOG_FILE = "logs/bakery.log";

const lines = fs
  .readFileSync(LOG_FILE, "utf8")
  .split("\n")
  .filter((line) => line.trim() !== "");

const levels = { INFO: 0, WARN: 0, ERROR: 0 };
const errors = [];

for (const line of lines) {
  const [, level, ...words] = line.trim().split(" ");
  levels[level] = (levels[level] ?? 0) + 1;
  if (level === "ERROR") {
    errors.push(words.join(" "));
  }
}

const report = { total: lines.length, levels, errors };
fs.writeFileSync("report.json", JSON.stringify(report, null, 2));

console.log(`Analyzed ${report.total} log lines`);
for (const [level, count] of Object.entries(levels)) {
  console.log(`${level}: ${count}`);
}
console.log("Report saved to report.json");
=== tests
output | The summary is printed exactly | Analyzed 8 log lines\nINFO: 4\nWARN: 2\nERROR: 2\nReport saved to report.json
expr | report.json has the total and the level counts | (() => { const r = JSON.parse($file("report.json")); return r.total === 8 && r.levels.INFO === 4 && r.levels.WARN === 2 && r.levels.ERROR === 2; })()
expr | report.json lists both error messages in full | (() => { const e = JSON.parse($file("report.json")).errors; return e.length === 2 && e[0] === "Mixer motor stalled" && e[1] === "Proofing cabinet door left open"; })()
expr | report.json is pretty-printed with 2 spaces | $file("report.json").includes("\n  \"total\": 8")
