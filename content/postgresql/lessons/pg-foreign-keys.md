---
title: Foreign Keys
kind: theory_practice
xp: 10
---
=== theory
Related tables are linked by storing one table's id in another. A **foreign key** makes the database guarantee the link is real:
```sql
CREATE TABLE authors (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title     TEXT NOT NULL,
  author_id INTEGER NOT NULL REFERENCES authors (id)
);
```
`REFERENCES authors (id)` means every `author_id` must match an existing author. PostgreSQL now:
- rejects a book whose `author_id` doesn't exist (`violates foreign key constraint`)
- rejects **deleting** an author who still has books, so no book is left pointing at nothing

You can choose what happens on delete instead:
```sql
author_id INTEGER REFERENCES authors (id) ON DELETE CASCADE   -- delete their books too
author_id INTEGER REFERENCES authors (id) ON DELETE SET NULL  -- keep books, clear the link
```
The foreign key column's type must match the referenced column (`INTEGER` here). Create the referenced table first.
=== task
The `authors` table already exists (Ursula Le Guin is id 1, Terry Pratchett is id 2).
1. Create `books` with `id` (`INTEGER` identity primary key), `title` (`TEXT`, required) and `author_id` (`INTEGER`, required, referencing `authors (id)`, default delete behaviour).
2. Insert `A Wizard of Earthsea` by author 1 and `Mort` by author 2.
3. List each book's `title` with its author's name as `author`, joining the tables, ordered by `title`:
```sql
SELECT b.title, a.name AS author
FROM books b JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```
=== hint
`author_id INTEGER NOT NULL REFERENCES authors (id)`. Don't add `ON DELETE CASCADE`: the default protects authors that still have books.
=== starter
CREATE TABLE books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  author_id INTEGER
);
=== solution
CREATE TABLE books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  author_id INTEGER NOT NULL REFERENCES authors (id)
);

INSERT INTO books (title, author_id) VALUES
  ('A Wizard of Earthsea', 1),
  ('Mort', 2);

SELECT b.title, a.name AS author
FROM books b JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
=== setup
CREATE TABLE authors (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO authors (name) VALUES ('Ursula Le Guin'), ('Terry Pratchett');
=== tests
expr | A book by a missing author (id 99) is rejected | SELECT cq_rejects('INSERT INTO books (title, author_id) VALUES (''Ghost'', 99)')
expr | A book without an author is rejected | SELECT cq_rejects('INSERT INTO books (title) VALUES (''Orphan'')')
expr | Deleting an author who has books is rejected | SELECT cq_rejects('DELETE FROM authors WHERE id = 1')
expr | Two books were added | SELECT count(*) = 2 FROM books
result | Lists both books with their authors | SELECT * FROM (VALUES ('A Wizard of Earthsea', 'Ursula Le Guin'), ('Mort', 'Terry Pratchett')) AS t(title, author);
