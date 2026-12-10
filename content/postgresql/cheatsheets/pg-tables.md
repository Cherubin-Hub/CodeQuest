## Tables, Types, and Constraints
- `CREATE TABLE name (col TYPE constraints, ...);`
- Types: `INTEGER`, `BIGINT`, `NUMERIC(p, s)` (money), `TEXT`, `VARCHAR(n)`, `BOOLEAN` (`t`/`f`), `DATE`, `TIMESTAMPTZ`.
- Auto ids: `id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY` (modern) or `id SERIAL PRIMARY KEY` (legacy).
- `PRIMARY KEY` = unique + not null. `NOT NULL` = required. `UNIQUE` = no duplicates. `CHECK (cond)` = custom rule.
- `DEFAULT value` fills a column you leave out of an `INSERT`.
- Foreign key: `author_id INTEGER REFERENCES authors (id)`, optionally `ON DELETE CASCADE` / `ON DELETE SET NULL`.
- Composite key: `PRIMARY KEY (student_id, course)` at the end of the column list.
- A `CHECK` passes when the value is `NULL`. Add `NOT NULL` if the value is required.
