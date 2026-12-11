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
