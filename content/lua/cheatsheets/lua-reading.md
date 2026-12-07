## Project Reading
- Trace multi-file Lua projects by checking `return` module tables first, then following how `main.lua` imports them with `require(...)`.
- Spot metatable prototypes (`__index`, `__tostring`), closure factories, and `pcall` boundaries before filling in orchestration logic.
