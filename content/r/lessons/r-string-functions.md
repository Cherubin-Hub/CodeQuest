---
title: String Functions
kind: theory_practice
xp: 10
---
=== theory
Base R has a toolkit for text:
```r
s <- "Hello World"
nchar(s)                # [1] 11
toupper(s); tolower(s)  # "HELLO WORLD" / "hello world"
substr(s, 1, 5)         # [1] "Hello"
strsplit(s, " ")[[1]]   # [1] "Hello" "World"
gsub("o", "0", s)       # replace all matches: [1] "Hell0 W0rld"
sub("o", "0", s)        # replace the first match only
grepl("World", s)       # does it match? [1] TRUE
trimws("  hi  ")        # [1] "hi"
```
`strsplit()` returns a **list** (one entry per input string), so `[[1]]` takes the first entry.
=== task
Create `word <- "Data Science"` and auto-print, in order:
1. `nchar(word)`
2. `toupper(word)`
3. The first 4 characters with `substr()`
4. The words, using `strsplit(word, " ")[[1]]`
5. `word` with every `"a"` replaced by `"@"` (use `gsub`)
6. Whether `word` contains `"Sci"` (use `grepl`)
7. `trimws("  padded  ")`
=== hint
`substr(word, 1, 4)` gives `"Data"`, and `gsub("a", "@", word)` replaces every lowercase `a`.
=== starter
word <- "Data Science"
# Call the seven string functions

=== solution
word <- "Data Science"
nchar(word)
toupper(word)
substr(word, 1, 4)
strsplit(word, " ")[[1]]
gsub("a", "@", word)
grepl("Sci", word)
trimws("  padded  ")
=== tests
output | Prints each string result | [1] 12\n[1] "DATA SCIENCE"\n[1] "Data"\n[1] "Data"    "Science"\n[1] "D@t@ Science"\n[1] TRUE\n[1] "padded"
code | Uses gsub and strsplit | /^(?=[\s\S]*gsub\s*\()(?=[\s\S]*strsplit\s*\()/
code | Uses grepl | /grepl\s*\(/
