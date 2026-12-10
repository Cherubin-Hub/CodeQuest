## Lookups
- `=VLOOKUP(value, $F$2:$H$5, col, FALSE)`: key in the table's first column, `col` counts from that column, `FALSE` = exact.
- Approximate (`TRUE`/omitted): largest value <= lookup in an ascending-sorted first column; use it for tiers only.
- `=XLOOKUP(value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])`: exact by default, can look left, multi-column return spills.
- `=INDEX(range, MATCH(value, keys, 0))`; two-way: `=INDEX(block, MATCH(row), MATCH(col))`.
- Not found = `#N/A`; column past the table = `#REF!`.
