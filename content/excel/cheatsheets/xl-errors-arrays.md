## Errors and Dynamic Arrays
- `#DIV/0!` divide by zero, `#N/A` not found, `#VALUE!` wrong type, `#REF!` bad reference, `#NAME?` typo or unquoted text, `#SPILL!` blocked spill, `#NUM!` impossible number.
- Errors propagate: fix the first one in the chain.
- `IFNA(lookup, "Unknown")` for lookups; `IFERROR(x, 0)` sparingly; `ISNUMBER`, `ISTEXT`, `ISBLANK`, `ISERROR`.
- Spilling formulas: `UNIQUE`, `SORT(range, col, -1)`, `FILTER(range, condition, "None")`, `SORTBY`, `SEQUENCE`.
- Only the top-left cell holds the formula; refer to the whole result with `H2#`.
