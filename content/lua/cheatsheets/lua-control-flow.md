## Control Flow and Loops
- Conditionals: `if cond then ... elseif other then ... else ... end`.
- `while cond do ... end` checks `cond` before every iteration.
- `repeat ... until cond` runs the body at least once and stops when `cond` becomes truthy (locals declared inside are visible in `until`!).
- Numeric `for`: `for i = start, stop, step do ... end` (`step` defaults to `1`; `i` is automatically `local` to the loop).
- Exit any loop early with `break`. (Lua does not have a `continue` keyword.)
