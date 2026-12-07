## Explicit Error Handling
- Go treats errors as ordinary return values: `func Parse(s string) (int, error)`.
- Create errors with `errors.New("message")` or formatted context with `fmt.Errorf("load %s: %w", name, err)`.
- Always check errors immediately using `if err := ...; err != nil { return ..., err }`.
- Define custom error types by implementing `Error() string`, and check wrapped or sentinel errors with `errors.Is(err, target)`.
