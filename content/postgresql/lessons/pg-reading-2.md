---
title: Project Reading: Quotes and NULLs
kind: theory_practice
xp: 10
---
=== theory
Two PostgreSQL gotchas show up again and again in code reviews.

**1. Single vs double quotes.** Single quotes are **text**. Double quotes are **identifiers** (table or column names):
```sql
WHERE status = 'active'    -- compares with the text active
WHERE status = "active"    -- ERROR: column "active" does not exist
```
Unquoted identifiers are folded to lowercase, so `SELECT Name FROM Users` really means `name` and `users`. Only double-quote a name if it was created with capitals or spaces, and better yet, never create names like that.

**2. NULL comparisons silently match nothing.** `WHERE deleted_at = NULL` doesn't raise an error. It just returns no rows, because the comparison is `NULL`, never true. The fix is `IS NULL` / `IS NOT NULL`. The same trap catches `<>`: `WHERE plan <> 'free'` also skips rows where `plan` is `NULL`. If you want those rows too, use `plan IS DISTINCT FROM 'free'`, which treats `NULL` as an ordinary value.

Bugs like these don't always crash. Sometimes the only symptom is a report with missing rows, so check results against the data, not just whether the query ran.
=== task
This query from the billing service should list every **active** account that has **not been deleted** and is **not on the `free` plan**. Accounts with no plan (`NULL`) count as not free and must be included. Return `email` and `plan`, ordered by `email`.

It has three bugs. Find and fix them.
=== hint
Text needs single quotes. `deleted_at = NULL` should be `deleted_at IS NULL`. To keep accounts with a `NULL` plan, use `plan IS DISTINCT FROM 'free'` (or `plan <> 'free' OR plan IS NULL`).
=== starter
-- billing/active_paid_accounts.sql
SELECT email, plan
FROM accounts
WHERE status = "active"
  AND deleted_at = NULL
  AND plan <> 'free'
ORDER BY email;
=== solution
-- billing/active_paid_accounts.sql
SELECT email, plan
FROM accounts
WHERE status = 'active'
  AND deleted_at IS NULL
  AND plan IS DISTINCT FROM 'free'
ORDER BY email;
=== setup
CREATE TABLE accounts (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  plan TEXT,
  deleted_at TIMESTAMPTZ
);
INSERT INTO accounts (email, status, plan, deleted_at) VALUES
  ('ana@co.test', 'active', 'pro', NULL),
  ('ben@co.test', 'active', 'free', NULL),
  ('cleo@co.test', 'active', NULL, NULL),
  ('dev@co.test', 'suspended', 'pro', NULL),
  ('eli@co.test', 'active', 'team', '2025-02-01 09:00:00+00'),
  ('fay@co.test', 'active', 'team', NULL);
=== tests
nocode | Doesn't compare with = NULL | /=\s*null/i
nocode | Doesn't put text in double quotes | /"active"/
columns | Columns are email and plan | email, plan
result | Active, not deleted, not free (NULL plan included) | SELECT email, plan FROM accounts WHERE status = 'active' AND deleted_at IS NULL AND (plan <> 'free' OR plan IS NULL) ORDER BY email;
