---
title: Mastery: Library Loan Report
kind: mastery
xp: 25
gems: 5
---
=== theory
This mastery task combines everything from the chapter: a CTE to aggregate, a `LEFT JOIN` to keep rows without matches, `GROUP BY` / `HAVING`, and `COALESCE` for missing values.

A good habit for reports: build the numbers in a CTE first, then join them to the descriptive tables (names, titles) at the end. Each step stays small and easy to check.
=== task
The library wants a report on **genres**. Return one row per genre with:
- `genre`
- `books`: how many books the library has in that genre
- `loans`: how many times books in that genre were borrowed (0 if never)

Only include genres with **at least 2 books**. Order by `loans` (highest first), then `genre`.

Tip: first count loans per book in a CTE (`loan_counts`), then `LEFT JOIN` it to `books`.
=== hint
`WITH loan_counts AS (SELECT book_id, COUNT(*) AS n FROM loans GROUP BY book_id)`, then `SELECT b.genre, COUNT(*) AS books, COALESCE(SUM(lc.n), 0) AS loans FROM books b LEFT JOIN loan_counts lc ON lc.book_id = b.id GROUP BY b.genre HAVING COUNT(*) >= 2 ...`
=== starter
-- genre | books | loans
=== solution
WITH loan_counts AS (
  SELECT book_id, COUNT(*) AS n
  FROM loans
  GROUP BY book_id
)
SELECT b.genre,
       COUNT(*) AS books,
       COALESCE(SUM(lc.n), 0) AS loans
FROM books b
LEFT JOIN loan_counts lc ON lc.book_id = b.id
GROUP BY b.genre
HAVING COUNT(*) >= 2
ORDER BY loans DESC, b.genre;
=== setup
CREATE TABLE books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  genre TEXT NOT NULL
);
INSERT INTO books (title, genre) VALUES
  ('Dune', 'sci-fi'), ('Neuromancer', 'sci-fi'), ('Foundation', 'sci-fi'),
  ('Emma', 'classic'), ('Dracula', 'classic'),
  ('Gone Girl', 'thriller'),
  ('Cosmos', 'science'), ('Brief History of Time', 'science');
CREATE TABLE loans (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books (id),
  loaned_on DATE NOT NULL
);
INSERT INTO loans (book_id, loaned_on) VALUES
  (1, '2025-01-03'), (1, '2025-02-11'), (2, '2025-01-20'),
  (4, '2025-01-05'), (5, '2025-02-01'), (5, '2025-02-20'), (5, '2025-03-02'),
  (6, '2025-03-04'), (6, '2025-03-10');
=== tests
code | Uses a CTE | /\bwith\s+\w+\s+as\s*\(/i
code | Uses LEFT JOIN | /left\s+(outer\s+)?join/i
columns | Columns are genre, books, loans | genre, books, loans
result | Genres with at least 2 books, by loans | SELECT b.genre, COUNT(*), COALESCE(SUM(lc.n), 0) FROM books b LEFT JOIN (SELECT book_id, COUNT(*) AS n FROM loans GROUP BY book_id) lc ON lc.book_id = b.id GROUP BY b.genre HAVING COUNT(*) >= 2 ORDER BY 3 DESC, 1;
