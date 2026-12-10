---
title: "Final Challenge: Word Counter"
kind: mastery
xp: 25
gems: 5
---
=== theory
Split text into words, count them with `table()`, sort the counts and filter by word length.

`sort()` on a table keeps the names, and with `decreasing = TRUE` the most frequent words come first (ties keep their alphabetical order).
=== task
1. Create `text <- "the cat sat on the mat the end"` and split it into `words` with `strsplit(text, " ")[[1]]`. Auto-print `length(words)`.
2. Store `table(words)` in `freq` and auto-print it.
3. Store the two most frequent entries, `sort(freq, decreasing = TRUE)[1:2]`, in `top` and auto-print `names(top)`.
4. Store the unique words with at least 3 characters in `long_words` and auto-print them.
=== hint
`unique(words[nchar(words) >= 3])` keeps the first appearance of each long word.
=== starter
text <- "the cat sat on the mat the end"
# Split, count, sort and filter

=== solution
text <- "the cat sat on the mat the end"
words <- strsplit(text, " ")[[1]]
length(words)
freq <- table(words)
freq
top <- sort(freq, decreasing = TRUE)[1:2]
names(top)
long_words <- unique(words[nchar(words) >= 3])
long_words
=== tests
output | Prints the word count, frequencies, top words and long words | [1] 8\nwords\ncat end mat  on sat the\n  1   1   1   1   1   3\n[1] "the" "cat"\n[1] "the" "cat" "sat" "mat" "end"
expr | the appears three times | $r('freq[["the"]]') === 3
code | Uses table() and sort() | /table\s*\([\s\S]*sort\s*\(/
