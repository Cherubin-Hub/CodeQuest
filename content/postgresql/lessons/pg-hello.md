---
title: Hello, PostgreSQL
kind: theory_practice
xp: 10
---
=== theory
**PostgreSQL** (often just "Postgres") is a free, open-source **relational database**. It stores data in **tables** made of rows and columns, and you talk to it with **SQL**. Banks, startups and huge web apps all run on it because it is reliable, strict about data, and packed with features.

Normally PostgreSQL runs as a **server** and programs connect to it. In this course a real PostgreSQL database runs right in your browser, so every statement you write is executed by the genuine engine.

A few ground rules:
- Each SQL **statement** ends with a semicolon `;`.
- Keywords like `SELECT` are case-insensitive. Writing them in capitals is just a convention.
- Text values go in **single quotes**: `'hello'`. Double quotes are for names (identifiers), not text.
- `--` starts a comment.

`SELECT` doesn't even need a table. It can compute values directly:
```sql
-- Say hello
SELECT 'Hi there' AS message, 6 * 7 AS answer;
```
```
message  | answer
---------+-------
Hi there | 42
(1 row)
```
`AS` gives a result column a name (an **alias**).
=== task
Write one `SELECT` that returns a single row with two columns:
1. `greeting`: the text `Hello, PostgreSQL!`
2. `total`: the result of `19 + 23`
=== hint
Put text in single quotes and name each column with `AS`: `SELECT 'Hello, PostgreSQL!' AS greeting, 19 + 23 AS total;`
=== starter
-- Return greeting and total
=== solution
SELECT 'Hello, PostgreSQL!' AS greeting, 19 + 23 AS total;
=== tests
columns | Columns are greeting and total | greeting, total
result | Returns the greeting and 42 | SELECT 'Hello, PostgreSQL!' AS greeting, 42 AS total;
includes | Prints the greeting | Hello, PostgreSQL!
