---
title: Challenge: Access Log Top IPs
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `cut`, `sort`, `uniq -c`, and `head` to rank the busiest client IP addresses from an access log.
=== task
Given `access.log`:
1. Extract the IP address (column 1, space-delimited) from every line.
2. Count requests per IP and sort descending by count.
3. Save the top 2 lines to `top_ips.txt`.
4. Print `top_ips.txt` with `cat`.
=== hint
Use `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -n 2 > top_ips.txt`, then `cat top_ips.txt`.
=== setup
==> access.log <==
10.0.0.5 GET /login 200
10.0.0.2 GET /home 200
10.0.0.5 POST /pay 500
10.0.0.8 GET /home 404
10.0.0.5 GET /api 500
10.0.0.2 GET /api 200
=== starter
#!/usr/bin/env bash
# Extract client IPs, count and rank descending, keep top 2 in top_ips.txt, and print
=== solution
#!/usr/bin/env bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -n 2 > top_ips.txt
cat top_ips.txt
=== tests
expr | top_ips.txt has top 2 IPs ranked descending | ($file("top_ips.txt") || "").trim().split("\n").map(l => l.trim()).join("\n") === "3 10.0.0.5\n2 10.0.0.2"
expr | Outputs top 2 ranked IPs | $logs().map(l => l.trim()).join("\n") === "3 10.0.0.5\n2 10.0.0.2"
code | Uses cut, sort, uniq -c, and head | /\bcut\b[\s\S]*\buniq\s+-c\b[\s\S]*\bhead\b/
