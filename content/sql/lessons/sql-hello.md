---
title: Hello, SQL!
kind: theory_practice
---
=== theory
**SQL** (Structured Query Language) is how you talk to a database. Instead of telling the computer *how* to find something step by step, you describe *what* you want, and the database works out the rest.

Every question you ask starts with `SELECT`. The simplest one doesn't even need a table:

```sql
SELECT 'Quest accepted!';
```

Running it gives back a tiny result table with one row:

```
'Quest accepted!'
-----------------
Quest accepted!
(1 row)
```

- Text values go inside **single quotes**: `'like this'`.
- Numbers need no quotes: `SELECT 42;`
- A semicolon `;` marks the end of a statement.
- Keywords like `SELECT` work in any case, but writing them in CAPITALS makes queries easier to read.
=== task
Write a query that selects the text `Hello, SQL!`.
=== hint
Put the text in single quotes after `SELECT`, and finish with a semicolon.
=== starter
-- Write your query below
=== solution
SELECT 'Hello, SQL!';
=== tests
code | Uses SELECT | /\bselect\b/i
result | Returns Hello, SQL! | SELECT 'Hello, SQL!';
