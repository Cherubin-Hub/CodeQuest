## Environment and HTTP CLI
- `export KEY=value` passes variables to child scripts and processes; `printenv KEY` reads them; `unset KEY` removes them.
- `( ... )` runs commands in an isolated subshell so variable or directory changes never leak out.
- `curl -s URL` fetches quietly; `-I` requests headers only; `-i` includes headers with body; `-X POST` sets the HTTP method.
