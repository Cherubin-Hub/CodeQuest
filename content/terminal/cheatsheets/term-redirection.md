## Streams, Pipes and Redirection
- `>` overwrites a file with stdout; `>>` appends stdout to a file.
- `2>` redirects stderr; `&>` redirects both stdout and stderr; `/dev/null` discards output.
- `2>&1` merges stderr into stdout (place before `|` or after `> file` carefully: `cmd 2>&1 | grep ...`).
- `cmd1 | cmd2` connects stdout of `cmd1` into stdin of `cmd2`.
- `tee file` writes stdin to `file` while passing it onward (`tee -a` appends).
