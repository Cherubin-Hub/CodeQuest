---
title: Lists
kind: theory_practice
xp: 10
---
=== theory
A **list** holds values of different types and lengths, including other lists:
```r
car <- list(make = "Volvo", year = 2020, tags = c("safe", "blue"))
car$make          # [1] "Volvo"
car[["year"]]     # [1] 2020
car$tags[1]       # [1] "safe"
length(car)       # [1] 3
names(car)        # [1] "make" "year" "tags"
```
`$name` and `[[ ]]` return the element itself, while single brackets `car["make"]` return a smaller **list**. Printing a list shows each element under its `$name`.
=== task
1. Create `person <- list(name = "Ada", age = 36, langs = c("R", "Python"))`.
2. Auto-print `person$name`, `person[["age"]]`, the second language, `length(person)` and `names(person)`.
3. Finally auto-print the whole `person` list.
=== hint
`person$langs[2]` returns `"Python"`.
=== starter
person <- list(name = "Ada", age = 36, langs = c("R", "Python"))
# Access the elements, then print the list

=== solution
person <- list(name = "Ada", age = 36, langs = c("R", "Python"))
person$name
person[["age"]]
person$langs[2]
length(person)
names(person)
person
=== tests
output | Prints each element and the full list | [1] "Ada"\n[1] 36\n[1] "Python"\n[1] 3\n[1] "name"  "age"   "langs"\n$name\n[1] "Ada"\n\n$age\n[1] 36\n\n$langs\n[1] "R"      "Python"
code | Uses [[ ]] | /\[\[\s*"age"\s*\]\]/
