## Control Flow, Loops & Arrays
- Use `if / else if / else` and the ternary operator `cond ? a : b` for branching.
- Always compare `String` values with `.equals(...)`, never `==`.
- Classic `switch (x) { case 1: ... break; default: ... }` vs modern arrow `switch`:
  `String label = switch (code) { case 1 -> "One"; default -> "Other"; };`
- Loops: `for (int i = 0; i < n; i++)`, `while (cond)`, `do { ... } while (cond);`, `break`, `continue`.
- Arrays: `int[] nums = {3, 1, 2};`, `new int[5]`, `nums.length`, enhanced `for (int n : nums)`.
- `java.util.Arrays`: `Arrays.toString(arr)` to format and `Arrays.sort(arr)` to sort in-place.