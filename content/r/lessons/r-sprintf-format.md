---
title: Formatting Numbers as Text
kind: theory_practice
xp: 10
---
=== theory
`sprintf()` fills a template with values, C-style:
```r
sprintf("%.1f%%", 45.25)       # [1] "45.2%"   (%% is a literal %)
sprintf("%5d|", 42L)           # [1] "   42|"  (width 5)
sprintf("%-5s|", "ab")         # [1] "ab   |"  (left-aligned)
sprintf("%s scored %d", "Ana", 9L)
```
`format()` controls how numbers look: `nsmall` sets the minimum decimals and `big.mark` adds thousands separators.
```r
format(3, nsmall = 2)              # [1] "3.00"
format(1500000, big.mark = ",")    # [1] "1,500,000"
```
=== task
1. Create `price <- 1234.5` and auto-print `sprintf("Price: $%.2f", price)`.
2. Auto-print `sprintf("%-6s|%3d", "ab", 7L)`.
3. Auto-print `format(price, nsmall = 2)`.
4. Auto-print `format(1234567, big.mark = ",")`.
5. Auto-print `round(2 / 3, 3)`.
=== hint
`%.2f` means "fixed point with 2 decimals". `%-6s` pads a string on the right to 6 characters.
=== starter
price <- 1234.5
# Format the price and the other numbers

=== solution
price <- 1234.5
sprintf("Price: $%.2f", price)
sprintf("%-6s|%3d", "ab", 7L)
format(price, nsmall = 2)
format(1234567, big.mark = ",")
round(2 / 3, 3)
=== tests
output | Prints the formatted strings | [1] "Price: $1234.50"\n[1] "ab    |  7"\n[1] "1234.50"\n[1] "1,234,567"\n[1] 0.667
code | Uses sprintf and format | /sprintf\s*\([\s\S]*format\s*\(/
code | Uses big.mark | /big\.mark/
