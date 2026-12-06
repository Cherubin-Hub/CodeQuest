## Bash Scripting Fundamentals
- Assign without spaces (`APP="LogOps"`); double-quote expansions (`"$APP"`), use `'...'` for literals.
- `${VAR:-default}` supplies a fallback; `$(cmd)` captures stdout; `$((a + b))` runs integer math.
- `if [ -f "$file" ]; then ... elif ... else ... fi` branches on file tests and `-eq`/`-gt`/`=`/`-z`/`-n`.
- `for x in a b c; do ...; done` and `while read -r line; do ...; done < file` iterate cleanly.
- Functions use `local var="$1"` for scope and `return 0`/`return 1` for status codes.
