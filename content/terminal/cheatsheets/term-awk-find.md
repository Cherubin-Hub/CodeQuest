## Awk, Find and Archives
- `awk -F, 'NR > 1 { sum += $2 } END { print sum }'` processes structured fields and aggregates totals.
- `find dir -type f -name "*.log"` walks directory trees (`-type d` for dirs, `-maxdepth N` for depth).
- `xargs` turns stdin lines/words into arguments (`xargs -I {} cmd {}` substitutes per line).
- `tar -cf archive.tar dir` creates an archive; `tar -tf` lists contents; `tar -xf` extracts files.
