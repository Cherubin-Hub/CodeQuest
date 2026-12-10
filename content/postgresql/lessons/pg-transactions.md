---
title: Transactions: BEGIN, COMMIT, ROLLBACK
kind: theory_practice
xp: 10
---
=== theory
A **transaction** groups statements into one all-or-nothing unit. The classic example is a bank transfer: taking money from one account and adding it to another must both happen, or neither.
```sql
BEGIN;
UPDATE accounts SET balance = balance - 50 WHERE owner = 'Alice';
UPDATE accounts SET balance = balance + 50 WHERE owner = 'Bob';
COMMIT;
```
- `BEGIN` starts a transaction.
- `COMMIT` saves all its changes at once. Until then, other sessions can't see them.
- `ROLLBACK` throws all its changes away, as if they never happened.

If any statement in a transaction fails, PostgreSQL marks the transaction as **aborted** and refuses further commands (`current transaction is aborted`) until you `ROLLBACK`. Half a transfer can never be saved.

Outside an explicit `BEGIN`, every statement is its own tiny transaction, committed automatically.

`SAVEPOINT name` sets a point inside a transaction that you can return to with `ROLLBACK TO SAVEPOINT name`, undoing only part of the work.

This is the **A** (atomicity) in ACID, and it's one of the main reasons to use a real database.
=== task
1. In a transaction, transfer `50.00` from `Alice` to `Bob` and **commit** it.
2. Start a second transaction, run `DELETE FROM accounts;` (oops!), then **roll it back**.
3. Finally `SELECT owner, balance FROM accounts ORDER BY owner;`
=== hint
`BEGIN; UPDATE ...; UPDATE ...; COMMIT;` then `BEGIN; DELETE FROM accounts; ROLLBACK;`
=== starter
UPDATE accounts SET balance = balance - 50 WHERE owner = 'Alice';

SELECT owner, balance FROM accounts ORDER BY owner;
=== solution
BEGIN;
UPDATE accounts SET balance = balance - 50.00 WHERE owner = 'Alice';
UPDATE accounts SET balance = balance + 50.00 WHERE owner = 'Bob';
COMMIT;

BEGIN;
DELETE FROM accounts;
ROLLBACK;

SELECT owner, balance FROM accounts ORDER BY owner;
=== setup
CREATE TABLE accounts (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner TEXT NOT NULL UNIQUE,
  balance NUMERIC(10, 2) NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (owner, balance) VALUES ('Alice', 200.00), ('Bob', 35.00), ('Chen', 90.00);
=== tests
code | Starts transactions with BEGIN | /\bbegin\b/i
code | Commits the transfer | /\bcommit\b/i
code | Rolls back the delete | /\brollback\b/i
expr | All three accounts survived the rolled-back delete | SELECT count(*) = 3 FROM accounts
expr | No transaction was left open | SELECT now() = statement_timestamp()
result | Alice 150.00, Bob 85.00, Chen 90.00 | SELECT * FROM (VALUES ('Alice', 150.00), ('Bob', 85.00), ('Chen', 90.00)) AS t(owner, balance);
