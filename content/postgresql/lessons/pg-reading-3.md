---
title: Project Reading: A Faulty Migration
kind: theory_practice
xp: 10
---
=== theory
Schema changes usually live in **migration files**, numbered SQL scripts that build the database step by step. A bug in a migration is expensive: once bad data gets in, it's hard to clean up. So constraints deserve careful review.

When reviewing a `CREATE TABLE`, ask for every column:
- Is it **required**? Then it needs `NOT NULL`.
- Must it be **unique**? (emails, codes, usernames)
- What values are **valid**? Read each `CHECK` slowly. A flipped `<` or `>` is easy to miss.
- Does it point at another table? Then it needs `REFERENCES`, and its type must match the referenced key.

Read the business rules first, then compare them line by line with the SQL.
=== task
Here is migration `003_create_reservations.sql` for a restaurant booking app. Compare it with the rules and fix the `CREATE TABLE` (the `tables` table already exists):

- `id`: identity primary key
- `table_id`: required, must reference `tables (id)`
- `guest_name`: required
- `party_size`: required, between 1 and 12
- `booking_code`: required and unique
- `reserved_for`: required timestamp with time zone

Keep the `INSERT` and the final `SELECT` as they are.
=== hint
Look for: a missing `REFERENCES`, a missing `NOT NULL`, a backwards `CHECK`, and a missing `UNIQUE`. `reserved_for` should be `TIMESTAMPTZ`.
=== starter
-- migrations/003_create_reservations.sql
CREATE TABLE reservations (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_id INTEGER NOT NULL,
  guest_name TEXT,
  party_size INTEGER NOT NULL CHECK (party_size < 1 OR party_size > 12),
  booking_code TEXT NOT NULL,
  reserved_for DATE NOT NULL
);

INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for)
VALUES (2, 'Okafor', 4, 'BK-1001', '2025-05-10 19:30:00+00');

SELECT guest_name, party_size, booking_code, reserved_for FROM reservations;
=== solution
-- migrations/003_create_reservations.sql
CREATE TABLE reservations (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_id INTEGER NOT NULL REFERENCES tables (id),
  guest_name TEXT NOT NULL,
  party_size INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 12),
  booking_code TEXT NOT NULL UNIQUE,
  reserved_for TIMESTAMPTZ NOT NULL
);

INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for)
VALUES (2, 'Okafor', 4, 'BK-1001', '2025-05-10 19:30:00+00');

SELECT guest_name, party_size, booking_code, reserved_for FROM reservations;
=== setup
CREATE TABLE tables (
  id INTEGER PRIMARY KEY,
  seats INTEGER NOT NULL
);
INSERT INTO tables (id, seats) VALUES (1, 2), (2, 4), (3, 8);
=== tests
expr | A reservation for a missing table is rejected | SELECT cq_rejects('INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for) VALUES (9, ''X'', 2, ''BK-9'', ''2025-05-11 18:00+00'')')
expr | A reservation without a guest name is rejected | SELECT cq_rejects('INSERT INTO reservations (table_id, party_size, booking_code, reserved_for) VALUES (1, 2, ''BK-2'', ''2025-05-11 18:00+00'')')
expr | A party of 0 or 13 is rejected | SELECT cq_rejects('INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for) VALUES (1, ''X'', 0, ''BK-3'', ''2025-05-11 18:00+00'')') AND cq_rejects('INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for) VALUES (1, ''X'', 13, ''BK-4'', ''2025-05-11 18:00+00'')')
expr | A duplicate booking code is rejected | SELECT cq_rejects('INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for) VALUES (1, ''X'', 2, ''BK-1001'', ''2025-05-11 18:00+00'')')
expr | A valid party of 12 is accepted | SELECT NOT cq_rejects('INSERT INTO reservations (table_id, guest_name, party_size, booking_code, reserved_for) VALUES (3, ''Big Group'', 12, ''BK-5'', ''2025-05-11 18:00+00'')')
result | The Okafor booking keeps its time | SELECT 'Okafor', 4, 'BK-1001', TIMESTAMPTZ '2025-05-10 19:30:00+00';
