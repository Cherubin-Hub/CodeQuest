## PostgreSQL Power Features
- Window functions keep every row: `RANK() OVER (PARTITION BY dept ORDER BY salary DESC)`.
- `ROW_NUMBER` gives 1,2,3,4; `RANK` gives 1,2,2,4; `DENSE_RANK` gives 1,2,2,3. `SUM(x) OVER (ORDER BY d)` is a running total; `LAG`/`LEAD` read neighbour rows.
- Arrays: `TEXT[]`, `ARRAY['a','b']` or `'{a,b}'`, `tags[1]` (1-based), `'x' = ANY(tags)`, `@>`, `&&`, `cardinality`, `unnest`, `array_agg`.
- JSONB: `->` returns JSON, `->>` returns text, chain for nesting, `(j->>'n')::numeric`, `j ? 'key'`, `j @> '{"k": "v"}'`.
- `CREATE VIEW name AS SELECT ...;` saves a query that always shows live data.
- `CREATE INDEX idx_name ON t (col);` speeds up lookups (PKs and UNIQUE get one automatically). `EXPLAIN` shows the plan.
- `BEGIN; ... COMMIT;` saves all or nothing; `ROLLBACK;` undoes; after an error the transaction is aborted until you `ROLLBACK`.
