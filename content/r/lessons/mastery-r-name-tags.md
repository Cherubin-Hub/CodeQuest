---
title: "Challenge: Conference Name Tags"
kind: mastery
xp: 25
gems: 5
---
=== theory
Put the string tools together: measure, transform, extract with a regular expression, and lay out aligned text with `sprintf()`.

In a regular expression, `(\\w)` captures one word character and `\\1` in the replacement puts it back. In R strings you write the backslash twice.
=== task
1. Create `people <- c("ada lovelace", "alan turing", "grace hopper")` and auto-print `nchar(people)`.
2. Store `toupper(people)` in `upper`.
3. Build initials with `toupper(gsub("(\\w)\\w*\\s*", "\\1", people))` and store them in `initials`.
4. Build `tags <- sprintf("%-14s [%s]", upper, initials)`.
5. Print the tags one per line with `cat(tags, sep = "\n")`.
=== hint
The regex keeps the first letter of each word and drops the rest of the word and any following spaces, so `"ada lovelace"` becomes `"al"` and then `"AL"`.
=== starter
people <- c("ada lovelace", "alan turing", "grace hopper")
# Measure, uppercase, build initials and print aligned tags

=== solution
people <- c("ada lovelace", "alan turing", "grace hopper")
nchar(people)
upper <- toupper(people)
initials <- toupper(gsub("(\\w)\\w*\\s*", "\\1", people))
tags <- sprintf("%-14s [%s]", upper, initials)
cat(tags, sep = "\n")
=== tests
output | Prints the lengths and three aligned tags | [1] 12 11 12\nADA LOVELACE   [AL]\nALAN TURING    [AT]\nGRACE HOPPER   [GH]
expr | initials are AL, AT, GH | JSON.stringify($vec("initials")) === '["AL","AT","GH"]'
code | Uses sprintf and gsub | /gsub\s*\([\s\S]*sprintf\s*\(/
