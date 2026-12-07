## Arrays, Slices, and Maps
- Arrays `[3]int{1, 2, 3}` have fixed length and copy by value; slices `[]int{1, 2, 3}` are dynamic views.
- Create slices with `make([]int, len, cap)`, grow with `append(s, x)`, slice with `s[low:high]`, and copy with `copy(dst, src)`.
- Iterate slices, arrays, and maps with `for i, v := range items` (use `_` to ignore index or value).
- Create maps with `map[string]int{"a": 1}` or `make(map[string]int)`.
- Check key presence with comma-ok (`val, ok := m[key]`), remove with `delete(m, key)`, and count with `len(m)`.
