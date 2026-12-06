## Sorting, Counting and Text Processing
- `grep` searches lines (`-i` ignore case, `-v` invert, `-n` line numbers, `-c` count, `-r` recursive).
- `sort` orders lines (`-n` numeric, `-r` reverse, `-u` unique, `-k N -t SEP` column sort).
- `uniq` collapses adjacent duplicates (`-c` counts, `-d` duplicates only); always `sort` first.
- `cut -d, -f1,3` extracts delimited fields; `tr 'a-z' 'A-Z'` translates or deletes (`-d`) characters.
- `sed 's/old/new/g'` substitutes text (`-i` edits in place, `/pat/d` deletes matching lines).
