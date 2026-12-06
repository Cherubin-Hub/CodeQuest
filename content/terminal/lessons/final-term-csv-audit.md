---
title: Challenge: CSV Payroll Audit
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `awk -F,`, `printf`, `sort`, and redirection to filter, format, sort, and total active payroll records from a CSV file.
=== task
Given `staff.csv` (`name,dept,salary,active`):
1. Use `awk -F,` to keep rows where `$4 == "true"` and format each line with `printf "%s (%s): %s\n", $1, $2, $3`, pipe to `sort`, and save the result to `active_staff.txt`.
2. Print `cat active_staff.txt`.
3. Use `awk -F,` to sum `$3` for rows where `$4 == "true"` and print `"Total:", total` in `END`.
=== hint
Use `awk -F, '$4 == "true" { printf "%s (%s): %s\n", $1, $2, $3 }' staff.csv | sort > active_staff.txt` for step 1.
=== setup
==> staff.csv <==
name,dept,salary,active
Ada,eng,140,true
Bob,sales,90,false
Linus,eng,160,true
Grace,ops,150,true
=== starter
#!/usr/bin/env bash
# Filter active staff into sorted active_staff.txt, print it, then print Total active salary
=== solution
#!/usr/bin/env bash
awk -F, '$4 == "true" { printf "%s (%s): %s\n", $1, $2, $3 }' staff.csv | sort > active_staff.txt
cat active_staff.txt
awk -F, '$4 == "true" { total += $3 } END { print "Total:", total }' staff.csv
=== tests
expr | active_staff.txt contains 3 sorted active employees | $file("active_staff.txt") === "Ada (eng): 140\nGrace (ops): 150\nLinus (eng): 160\n"
output | Prints sorted active staff and Total: 450 | Ada (eng): 140\nGrace (ops): 150\nLinus (eng): 160\nTotal: 450
code | Uses awk -F, and sort | /\bawk\s+-F[\s\S]*\bsort\b/
