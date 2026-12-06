---
title: Inspecting HTTP Endpoints with curl
kind: theory_practice
xp: 10
---
=== theory
`curl` makes HTTP requests directly from the terminal:
- `curl -s URL` fetches the response body silently.
- `curl -s -I URL` requests HTTP response headers only.
- `curl -s -X POST URL` sends a `POST` request (combine with `-H` for headers and `-d` for body).
- Redirect output with `> file.json` to save a response payload.
=== task
1. Fetch `https://api.example.com/health` with `curl -s` and save the JSON response to `health.json`.
2. Fetch headers from `https://api.example.com/health` with `curl -s -I` and pipe to `head -n 1`.
3. Send a `POST` request to `https://api.example.com/deploy` with `curl -s -X POST`.
=== hint
Redirect the first `curl` call with `> health.json`, pipe the `-I` call to `head -n 1`, and print the `-X POST` call.
=== starter
#!/usr/bin/env bash
# Save /health to health.json, print status header with -I, and send POST /deploy
=== solution
#!/usr/bin/env bash
curl -s https://api.example.com/health > health.json
curl -s -I https://api.example.com/health | head -n 1
curl -s -X POST https://api.example.com/deploy
=== tests
expr | Saves health.json | $file("health.json") === '{"status":"healthy","uptime":99.9}\n'
includes | Prints HTTP 200 status line | HTTP/1.1 200 OK
includes | Prints POST JSON response | "method":"POST"
code | Uses curl -I and -X POST | /\bcurl\b[\s\S]*-I[\s\S]*-X\s+POST/
