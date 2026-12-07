## Blocks and Enumerable
- Blocks use `{ |x| ... }` (single-line) or `do |x| ... end` (multi-line).
- Iterate with `.each { |x| ... }` and `.each_with_index { |x, i| ... }`.
- Transform & filter: `.map`/`.collect`, `.select`/`.filter`, `.reject`, `.find`/`.detect`, `.sort_by`.
- Aggregate & test: `.reduce`/`.inject`, `.any?`, `.all?`, `.none?`, `.count`, `.group_by`.
- Symbol-to-proc shorthand `&:method` turns `%w[a b].map(&:upcase)` into `["A", "B"]`.
