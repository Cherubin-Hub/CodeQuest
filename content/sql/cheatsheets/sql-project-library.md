## The books table
| Column | Meaning |
|---|---|
| `title`, `author`, `genre` | text about the book |
| `year`, `pages` | release year, length |
| `rating` | average score out of 5 |
| `available` | `1` on the shelf, `0` borrowed |
| `series` | series name, or `NULL` if standalone |

## Step by step
```sql
-- 1. Pick columns
SELECT title, author, year
FROM books;

-- 2. Filter rows
SELECT title, author, genre, year
FROM books
WHERE available = 1;

-- 3. Fill NULLs
SELECT title, author, genre, year,
       COALESCE(series, 'Standalone') AS series
FROM books
WHERE available = 1;

-- 4. Sort and keep the top 5
SELECT title, author, genre, year,
       COALESCE(series, 'Standalone') AS series, rating
FROM books
WHERE available = 1
ORDER BY rating DESC
LIMIT 5;
```

## Tips
- Build a query one clause at a time and run it after each change
- Name columns instead of `SELECT *` when the result is for people to read
- Give calculated columns an alias with `AS`
- Clause order: `SELECT` → `FROM` → `WHERE` → `ORDER BY` → `LIMIT`
