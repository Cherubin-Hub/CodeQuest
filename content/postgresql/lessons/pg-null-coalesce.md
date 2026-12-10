---
title: NULL and COALESCE
kind: theory_practice
xp: 10
---
=== theory
`NULL` means **unknown / missing**. It is not zero and not an empty string, and it behaves differently from every other value:
```sql
SELECT NULL = NULL;     -- NULL (not true!)
SELECT 5 + NULL;        -- NULL
SELECT 'a' || NULL;     -- NULL
```
Any comparison with `NULL` gives `NULL`, and `WHERE` only keeps rows where the condition is **true**. So `WHERE phone = NULL` never matches anything. Use the special operators:
```sql
WHERE phone IS NULL
WHERE phone IS NOT NULL
```
**`COALESCE(a, b, ...)`** returns the first argument that isn't `NULL`. It's perfect for fallbacks:
```sql
SELECT name, COALESCE(nickname, name) AS display_name
FROM contacts;
```
Aggregates skip `NULL`s: `COUNT(phone)` counts only rows that have a phone, while `COUNT(*)` counts all rows. When sorting, PostgreSQL puts `NULL`s **last** in ascending order. Change it with `ORDER BY col NULLS FIRST`.
=== task
From `contacts`, list everyone who **has an email**. Return:
1. `name`
2. `display_name`: their `nickname`, or their `name` if there is no nickname
3. `phone`: their phone, or the text `no phone`

Order by `name`.
=== hint
`COALESCE(nickname, name) AS display_name, COALESCE(phone, 'no phone') AS phone ... WHERE email IS NOT NULL`
=== starter
SELECT name, nickname AS display_name, phone
FROM contacts
WHERE email != NULL
ORDER BY name;
=== solution
SELECT name,
       COALESCE(nickname, name) AS display_name,
       COALESCE(phone, 'no phone') AS phone
FROM contacts
WHERE email IS NOT NULL
ORDER BY name;
=== setup
CREATE TABLE contacts (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  email TEXT,
  phone TEXT
);
INSERT INTO contacts (name, nickname, email, phone) VALUES
  ('Beatrice', 'Bea', 'bea@mail.test', NULL),
  ('Carlos', NULL, 'carlos@mail.test', '555-0101'),
  ('Dmitri', 'Dima', NULL, '555-0102'),
  ('Alice', NULL, 'alice@mail.test', NULL),
  ('Eve', 'Evie', 'eve@mail.test', '555-0104');
=== tests
nocode | Doesn't compare with = NULL or != NULL | /(=|<>|!=)\s*null/i
code | Uses COALESCE | /coalesce\s*\(/i
columns | Columns are name, display_name, phone | name, display_name, phone
result | Contacts with email, with fallbacks | SELECT name, COALESCE(nickname, name), COALESCE(phone, 'no phone') FROM contacts WHERE email IS NOT NULL ORDER BY name;
