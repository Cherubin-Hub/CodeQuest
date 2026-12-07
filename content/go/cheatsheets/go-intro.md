## Introduction to Go
- Every executable Go program starts with `package main`, imports packages like `"fmt"`, and enters at `func main()`.
- Declare variables with `var name type = value` or shorthand `name := value` inside functions.
- Uninitialized variables take Go's **zero values**: `0` for numbers, `""` for `string`, `false` for `bool`, `nil` for slices/maps/pointers.
- Dividing two `int` values truncates toward zero (`7 / 2 == 3`); convert with `float64(7) / 2` for decimals.
- Use `const` and `iota` for sequential constants starting at `0`.
- Format values with `fmt.Printf` / `fmt.Sprintf`: `%s` (string), `%d` (int), `%.2f` (float), `%t` (bool), `%v` / `%+v` (value / struct fields), `%T` (type).
