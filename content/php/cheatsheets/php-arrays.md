## Arrays & Built-in Helpers
- **Indexed & associative**: `$nums = [1, 2, 3];` and `$user = ["name" => "Ada", "role" => "dev"];`.
- Append cleanly with `$nums[] = 4;` and iterate via `foreach ($user as $k => $v)`.
- **Functional transforms**: `array_map(fn($x) => ..., $arr)`, `array_filter($arr, fn($x) => ...)`, `array_reduce(...)`, `array_merge(...)`.
- **Strings & JSON**: `explode(",", $csv)`, `implode("-", $parts)`, `json_encode($data)`, `json_decode($json, true)`.
