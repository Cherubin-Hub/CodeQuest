---
title: Recap: Environment-Driven API Probe
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `export`, child scripts, `curl`, `grep`, and file checks (`[ -s ... ]`) to drive an HTTP health probe via environment configuration.
=== task
Given `probe.sh` (which uses `$API_URL` to save `status.json` and grep `"Ada"` from `/users`):
1. `export API_URL="https://api.example.com"`.
2. Run `bash probe.sh`.
3. Check `[ -s status.json ]` and print `cat status.json`.
=== hint
Export `API_URL="https://api.example.com"` before calling `bash probe.sh`, then `if [ -s status.json ]; then cat status.json; fi`.
=== setup
==> probe.sh <==
curl -s "${API_URL}/health" > status.json
curl -s "${API_URL}/users" | grep -o "Ada"
=== starter
#!/usr/bin/env bash
# Export API_URL, run probe.sh, verify status.json is non-empty, and print it
=== solution
#!/usr/bin/env bash
export API_URL="https://api.example.com"
bash probe.sh
if [ -s status.json ]; then
  cat status.json
fi
=== tests
expr | Saves status.json from API_URL | $file("status.json") === '{"status":"healthy","uptime":99.9}\n'
output | Prints Ada and health JSON | Ada\n{"status":"healthy","uptime":99.9}
code | Exports API_URL and runs probe.sh | /\bexport\s+API_URL=[\s\S]*bash\s+probe\.sh/
