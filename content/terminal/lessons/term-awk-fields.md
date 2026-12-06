---
title: Field Processing and Sums with awk
kind: theory_practice
xp: 10
---
=== theory
`awk` processes delimited records into fields `$1`, `$2`, ..., `$NF`:
- `-F,` sets `,` as the field separator.
- `NR` tracks the current line number (`NR > 1` skips a CSV header).
- `END { ... }` runs once after all lines have been processed, ideal for printing accumulated totals.
=== task
Given `sales.csv` (`item,qty,price`):
Use a single `awk -F,` command that skips row `1` (`NR > 1`), adds `$2 * $3` to `sum`, prints `$1, $2 * $3` for each item row, and prints `"TOTAL", sum` in an `END` block.
=== hint
Write: `awk -F, 'NR > 1 { sum += $2 * $3; print $1, $2 * $3 } END { print "TOTAL", sum }' sales.csv`.
=== setup
==> sales.csv <==
item,qty,price
Keyboard,2,50
Mouse,4,25
Cable,5,10
=== starter
#!/usr/bin/env bash
# Print item subtotals and grand TOTAL from sales.csv using awk
=== solution
#!/usr/bin/env bash
awk -F, 'NR > 1 { sum += $2 * $3; print $1, $2 * $3 } END { print "TOTAL", sum }' sales.csv
=== tests
output | Prints item subtotals and grand total | Keyboard 100\nMouse 100\nCable 50\nTOTAL 250
code | Uses awk -F, with NR and END | /\bawk\s+-F[\s\S]*NR[\s\S]*END\b/
