---
title: Building and Changing Lists
kind: theory_practice
xp: 10
---
=== theory
Assign to a new name to add an element, and assign `NULL` to remove one:
```r
cfg <- list(a = 1)
cfg$b <- 2        # add
cfg$a <- NULL     # remove
names(cfg)        # [1] "b"
```
Start from an empty `list()` and fill it with `lst[["key"]] <- value`. `unlist()` flattens a list into a (named) vector, and you can loop over `names(lst)`.
=== task
1. Create `config <- list(debug = FALSE, retries = 3)`. Change `retries` to `5`, add `timeout = 30`, and remove `debug`.
2. Auto-print `names(config)`, then `unlist(config)`.
3. Create `inventory <- list()` and add `apples` = `10` and `pears` = `4` using `[[ ]]`.
4. Loop over `names(inventory)` adding each count to `total` (start at `0`) and auto-print `total`.
=== hint
`config$debug <- NULL` deletes the element. Inside the loop use `inventory[[item]]`.
=== starter
config <- list(debug = FALSE, retries = 3)
inventory <- list()
total <- 0
# Modify config, fill inventory and sum it

=== solution
config <- list(debug = FALSE, retries = 3)
config$retries <- 5
config$timeout <- 30
config$debug <- NULL
names(config)
unlist(config)
inventory <- list()
inventory[["apples"]] <- 10
inventory[["pears"]] <- 4
total <- 0
for (item in names(inventory)) {
  total <- total + inventory[[item]]
}
total
=== tests
output | Prints the names, the flattened config and the total | [1] "retries" "timeout"\nretries timeout\n      5      30\n[1] 14
expr | config no longer has debug | $names("config").join(",") === "retries,timeout"
expr | inventory has two items | $var("inventory").apples === 10 && $var("inventory").pears === 4
