## Introduction to PostgreSQL
- PostgreSQL is an open-source relational database: data lives in typed tables, and you query it with SQL.
- End every statement with `;`. Keywords are case-insensitive, and `--` starts a comment.
- `'single quotes'` are text; `"double quotes"` are identifiers (table/column names).
- `SELECT expr AS alias FROM table;` returns columns and computed values; `*` means all columns.
- psql meta-commands (`\l`, `\c db`, `\dt`, `\d table`, `\q`) only work in the psql terminal.
- In SQL, use the catalog instead: `information_schema.tables` and `information_schema.columns` (`ORDER BY ordinal_position`).
- `ROUND(x, 2)` rounds; integer `/` drops the remainder, `NUMERIC` keeps decimals; `||` joins text.
