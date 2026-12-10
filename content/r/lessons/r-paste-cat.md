---
title: Joining Text with paste() and cat()
kind: theory_practice
xp: 10
---
=== theory
`paste()` joins values into strings, separated by a space by default; `paste0()` uses no separator. Both are vectorized:
```r
paste("Hi", "there")          # [1] "Hi there"
paste0("x", 1:2)              # [1] "x1" "x2"
paste(c("a", "b"), collapse = "-")  # [1] "a-b"
```
`cat()` prints its arguments separated by `sep` (a space by default) and returns nothing:
```r
cat("Total:", 10, "\n")       # Total: 10
cat("one", "two", sep = "\n") # one, then two on the next line
```
=== task
1. Create `first <- "Grace"` and `last <- "Hopper"`, join them with `paste()` into `full`, and auto-print `full`.
2. Auto-print `paste0("ID-", 1:3)`.
3. Auto-print `c("a", "b", "c")` collapsed into one string with `"+"`.
4. Use `cat()` to print `Name:`, `full` and `"\n"`.
5. Use `cat("Line 1", "Line 2", sep = "\n")` to print two lines.
=== hint
`paste(c("a", "b", "c"), collapse = "+")` gives `"a+b+c"`.
=== starter
first <- "Grace"
last <- "Hopper"
# Build full, then try paste0, collapse and cat

=== solution
first <- "Grace"
last <- "Hopper"
full <- paste(first, last)
full
paste0("ID-", 1:3)
paste(c("a", "b", "c"), collapse = "+")
cat("Name:", full, "\n")
cat("Line 1", "Line 2", sep = "\n")
=== tests
output | Prints the joined strings and cat output | [1] "Grace Hopper"\n[1] "ID-1" "ID-2" "ID-3"\n[1] "a+b+c"\nName: Grace Hopper\nLine 1\nLine 2
expr | full is "Grace Hopper" | $var("full") === "Grace Hopper"
code | Uses collapse | /collapse\s*=/
