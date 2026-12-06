---
title: Final Project: LogOps Toolkit
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Terminal & Bash Fundamentals** into a multi-script **LogOps Toolkit**:
- `logops.sh` (entry point): configures `LOG_DIR="logs"` and `OUT_DIR="dist"`, creates `dist/`, orchestrates the three worker scripts in `bin/`, and prints the final report.
- `bin/collect.sh`: discovers `*.log` files (skipping `.tmp`), filters `ERROR` lines, and writes `dist/errors.log`.
- `bin/summarize.sh`: writes `=== LogOps Report ===`, ranks failing endpoints by frequency (`awk` + `sort` + `uniq -c` + `sort -rn`), and appends `Total: N`.
- `bin/package.sh`: bundles `dist/` into `logops-bundle.tar` and restricts permissions to `600`.
=== task
Complete the four scripts in the toolkit:
1. `logops.sh`:
   - `export LOG_DIR="logs"` and `export OUT_DIR="dist"`.
   - Ensure `$OUT_DIR` exists with `mkdir -p "$OUT_DIR"`.
   - Run `bash bin/collect.sh "$LOG_DIR" "$OUT_DIR/errors.log"`.
   - Run `bash bin/summarize.sh "$OUT_DIR/errors.log" "$OUT_DIR/report.txt"`.
   - Run `bash bin/package.sh "$OUT_DIR" "logops-bundle.tar"`.
   - Print `cat "$OUT_DIR/report.txt"`.
2. `bin/collect.sh`:
   - Find all `*.log` files under `$1`, sort paths, filter `ERROR` lines per file using `xargs -I {} grep "ERROR" {}`, and write to `$2`.
3. `bin/summarize.sh`:
   - Write `"=== LogOps Report ==="` to `$2` (`>`).
   - Extract field `$4` (endpoint) from `$1` with `awk`, pipe through `sort | uniq -c | sort -rn`, and append to `$2` (`>>`).
   - Capture `COUNT=$(wc -l < "$1")` and append `"Total: $COUNT"` to `$2` (`>>`).
4. `bin/package.sh`:
   - Archive `$1` into `$2` with `tar -cf "$2" "$1"`.
   - Restrict `$2` permissions to `600` with `chmod 600 "$2"`.
=== hint
Capture `COUNT=$(wc -l < "$IN_FILE")` in its own variable assignment before `echo "Total: $COUNT" >> "$OUT_FILE"`.
=== setup
==> logs/gateway.log <==
2026-12-06 ERROR 502 /checkout
2026-12-06 INFO 200 /health
2026-12-06 ERROR 500 /pay
==> logs/billing.log <==
2026-12-06 ERROR 500 /pay
2026-12-06 WARN 429 /invoice
==> logs/scratch.tmp <==
2026-12-06 ERROR 500 /ignore
=== starter
==> logops.sh <==
#!/usr/bin/env bash
export LOG_DIR="logs"
export OUT_DIR="dist"

# Create $OUT_DIR, invoke collect.sh, summarize.sh, package.sh, and print report.txt

==> bin/collect.sh <==
#!/usr/bin/env bash
SRC_DIR="$1"
DEST_FILE="$2"
# Find *.log files in $SRC_DIR, grep ERROR lines, and write to $DEST_FILE

==> bin/summarize.sh <==
#!/usr/bin/env bash
IN_FILE="$1"
OUT_FILE="$2"
# Write === LogOps Report ===, ranked endpoint counts, and Total: N to $OUT_FILE

==> bin/package.sh <==
#!/usr/bin/env bash
SRC_DIR="$1"
ARCHIVE="$2"
# Archive $SRC_DIR into $ARCHIVE and chmod 600 $ARCHIVE
=== solution
==> logops.sh <==
#!/usr/bin/env bash
export LOG_DIR="logs"
export OUT_DIR="dist"

mkdir -p "$OUT_DIR"
bash bin/collect.sh "$LOG_DIR" "$OUT_DIR/errors.log"
bash bin/summarize.sh "$OUT_DIR/errors.log" "$OUT_DIR/report.txt"
bash bin/package.sh "$OUT_DIR" "logops-bundle.tar"
cat "$OUT_DIR/report.txt"

==> bin/collect.sh <==
#!/usr/bin/env bash
SRC_DIR="$1"
DEST_FILE="$2"
find "$SRC_DIR" -type f -name "*.log" | sort | xargs -I {} grep "ERROR" {} > "$DEST_FILE"

==> bin/summarize.sh <==
#!/usr/bin/env bash
IN_FILE="$1"
OUT_FILE="$2"
echo "=== LogOps Report ===" > "$OUT_FILE"
awk '{ print $4 }' "$IN_FILE" | sort | uniq -c | sort -rn >> "$OUT_FILE"
COUNT=$(wc -l < "$IN_FILE")
echo "Total: $COUNT" >> "$OUT_FILE"

==> bin/package.sh <==
#!/usr/bin/env bash
SRC_DIR="$1"
ARCHIVE="$2"
tar -cf "$ARCHIVE" "$SRC_DIR"
chmod 600 "$ARCHIVE"
=== tests
expr | Collects 3 ERROR lines into dist/errors.log excluding .tmp | ($file("dist/errors.log") || "").trim().split("\n").length === 3 && !($file("dist/errors.log") || "").includes("/ignore")
expr | Generates dist/report.txt with ranked endpoints and Total: 3 | ($file("dist/report.txt") || "").includes("=== LogOps Report ===") && ($file("dist/report.txt") || "").includes("2 /pay") && ($file("dist/report.txt") || "").includes("1 /checkout") && ($file("dist/report.txt") || "").includes("Total: 3")
expr | Creates logops-bundle.tar with 600 permissions | $exists("logops-bundle.tar") && $perms("logops-bundle.tar") === "600" && ($file("logops-bundle.tar") || "").includes("dist/report.txt")
includes | Prints final report | Total: 3
exitcode | Exits cleanly with 0 | 0
