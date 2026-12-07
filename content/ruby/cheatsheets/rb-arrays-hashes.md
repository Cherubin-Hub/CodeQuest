## Arrays and Hashes
- Arrays: `[1, 2, 3]` or word arrays `%w[alpha beta gamma]`.
- Mutate arrays with `.push(x)` or `<< x` and `.pop`.
- Inspect & transform arrays: `.first`, `.last`, `.length`/`.size`, `.empty?`, `.include?`, `.join(",")`, `.uniq`, `.sort`, `.reverse`, `.sum`, `.min`, `.max`, `.flatten`, `.compact`, `.take(n)`, `.drop(n)`.
- Hashes store key-value pairs: `{ name: "Ada", role: :admin }` (symbol keys) or `{ "a" => 1 }` (hash rockets).
- Read safely with `h[:key]` or `h.fetch(:key, default)`.
- Inspect & update hashes with `.keys`, `.values`, `.key?`/`.has_key?`, `.merge`, `.delete`, `.each { |k, v| ... }`.
