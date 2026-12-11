---
title: Clean Text at an Input Boundary
kind: theory_practice
---
=== theory
A string’s trim() method returns a copy without leading or trailing whitespace. toLowerCase() returns a lowercase copy. Neither changes the original string. Normalize user input at a boundary when the rule is case-insensitive; avoid changing a person’s display name just because a comparison needs lowercase text.
=== task
Write normalizeCommand(text) returning trimmed, lowercase text. Do not remove spaces inside the command.
=== hint
Chain trim() and toLowerCase().
=== starter
function normalizeCommand(text){
 // Normalize the edges and capitalization.
}
=== solution
function normalizeCommand(text) {
    return text.trim().toLowerCase();
}
=== tests
expr | Trims and lowercases | normalizeCommand("  HeLP  ")==="help"&&normalizeCommand("GO NORTH")==="go north"
expr | Handles empty text | normalizeCommand("   ")===""

=== quiz
? What does `"  Go North ".trim().toLowerCase()` return?
- `"gonorth"`
- `"  go north "`
+ `"go north"`
> `trim` removes only the spaces at the edges, then `toLowerCase` lowercases every letter.

? What does `"  a  b  ".trim()` return?
+ `"a  b"`
- `"ab"`
- `"a b"`
> `trim` never touches whitespace inside the string, only at the start and end.

? What is in `text` after this runs?
```js
let text = "  HELP ";
text.trim();
```
- `"HELP"`
+ `"  HELP "`
- `"help"`
> Strings can't be changed. `trim` returns a new string, and here that result is thrown away.

? When is lowercasing input a good idea?
+ When comparing text in a case-insensitive way, such as commands
- Always, before storing a person's display name
- Never; it changes the original string
> Normalize for comparisons, but keep display names as the person typed them.
