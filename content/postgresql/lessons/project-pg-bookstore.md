---
title: Final Project: Bookstore Database
kind: project
xp: 100
gems: 25
---
=== theory
Time to build a complete PostgreSQL database from an empty schema, the way you would for a real app: an online **bookstore**.

You'll use everything from this course:
- **Tables and types**: identity keys, `TEXT`, `NUMERIC`, `DATE`, `INTEGER`, and a `TEXT[]` array
- **Constraints**: `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`, foreign keys (including `ON DELETE CASCADE`), and a composite primary key
- **Transactions**: load the data all-or-nothing with `BEGIN` / `COMMIT`
- **Indexes and views**: index a foreign key, and wrap a reporting query in a view
- **Queries**: `LEFT JOIN`, `GROUP BY`, `COALESCE`, and a window function for the final ranking

The data `INSERT`s are already written for you in the starter. Your job is the schema around them, the view, and the report. Build it top to bottom: tables first (a foreign key needs its target table to exist), then data, then the index and view, then the query.
=== task
Build the bookstore. Each numbered item is checked by a test.

**Schema**
1. `authors`: `id` (`INTEGER` identity primary key), `name` (`TEXT`, required, unique).
2. `books`: `id` (identity PK), `title` (`TEXT`, required), `author_id` (`INTEGER`, required, references `authors`), `price` (`NUMERIC(8, 2)`, required, greater than 0), `stock` (`INTEGER`, required, default `0`, never negative), `tags` (`TEXT[]`, required, default `'{}'`).
3. `customers`: `id` (identity PK), `email` (`TEXT`, required, unique), `name` (`TEXT`, required).
4. `orders`: `id` (identity PK), `customer_id` (`INTEGER`, required, references `customers`), `ordered_on` (`DATE`, required).
5. `order_items`: `order_id` (references `orders`, and deleting an order deletes its items: `ON DELETE CASCADE`), `book_id` (references `books`), `qty` (`INTEGER`, required, greater than 0), `unit_price` (`NUMERIC(8, 2)`, required), with **primary key `(order_id, book_id)`**.

**Data and performance**
6. Wrap the provided `INSERT` statements in a transaction (`BEGIN` ... `COMMIT`).
7. Create an index named `idx_order_items_book_id` on `order_items (book_id)`.

**Reporting**
8. Create a view `book_sales` with one row per book: `title`, `author` (the author's name), `units_sold` (total `qty`, `0` if never sold) and `revenue` (total `qty * unit_price`, `0` if never sold).
9. Final query: from `book_sales`, return `title`, `author`, `units_sold`, `revenue` and `sales_rank` (`RANK()` by revenue, highest first), ordered by `sales_rank`, then `title`.
=== hint
Create the tables in the order authors → books → customers → orders → order_items. In the view, start `FROM books b JOIN authors a ...` and `LEFT JOIN order_items oi ON oi.book_id = b.id`, then `GROUP BY b.id, a.name` with `COALESCE(SUM(...), 0)`. The final query uses `RANK() OVER (ORDER BY revenue DESC) AS sales_rank`.
=== starter
-- 1-5. CREATE TABLE statements go here


-- 6. Wrap these inserts in a transaction
INSERT INTO authors (name) VALUES ('Octavia Butler'), ('Terry Pratchett'), ('Ursula Le Guin');

INSERT INTO books (title, author_id, price, stock, tags) VALUES
  ('Kindred', 1, 14.00, 5, '{classic,sci-fi}'),
  ('Parable of the Sower', 1, 16.50, 2, '{sci-fi,dystopia}'),
  ('Guards! Guards!', 2, 11.00, 8, '{fantasy,humor}'),
  ('Mort', 2, 10.50, 0, '{fantasy}'),
  ('The Dispossessed', 3, 15.00, 3, '{sci-fi,classic}');

INSERT INTO customers (email, name) VALUES
  ('ana@books.test', 'Ana'), ('ben@books.test', 'Ben'), ('cleo@books.test', 'Cleo');

INSERT INTO orders (customer_id, ordered_on) VALUES
  (1, '2025-04-01'), (2, '2025-04-03'), (1, '2025-04-10'), (3, '2025-04-12');

INSERT INTO order_items (order_id, book_id, qty, unit_price) VALUES
  (1, 1, 1, 14.00), (1, 3, 2, 11.00),
  (2, 3, 1, 11.00), (2, 5, 1, 15.00),
  (3, 2, 1, 16.50),
  (4, 1, 2, 14.00), (4, 3, 1, 11.00);

-- 7. index

-- 8. view book_sales

-- 9. final report
=== solution
CREATE TABLE authors (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  author_id INTEGER NOT NULL REFERENCES authors (id),
  price NUMERIC(8, 2) NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  tags TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE customers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  ordered_on DATE NOT NULL
);

CREATE TABLE order_items (
  order_id INTEGER REFERENCES orders (id) ON DELETE CASCADE,
  book_id INTEGER REFERENCES books (id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(8, 2) NOT NULL,
  PRIMARY KEY (order_id, book_id)
);

BEGIN;
INSERT INTO authors (name) VALUES ('Octavia Butler'), ('Terry Pratchett'), ('Ursula Le Guin');

INSERT INTO books (title, author_id, price, stock, tags) VALUES
  ('Kindred', 1, 14.00, 5, '{classic,sci-fi}'),
  ('Parable of the Sower', 1, 16.50, 2, '{sci-fi,dystopia}'),
  ('Guards! Guards!', 2, 11.00, 8, '{fantasy,humor}'),
  ('Mort', 2, 10.50, 0, '{fantasy}'),
  ('The Dispossessed', 3, 15.00, 3, '{sci-fi,classic}');

INSERT INTO customers (email, name) VALUES
  ('ana@books.test', 'Ana'), ('ben@books.test', 'Ben'), ('cleo@books.test', 'Cleo');

INSERT INTO orders (customer_id, ordered_on) VALUES
  (1, '2025-04-01'), (2, '2025-04-03'), (1, '2025-04-10'), (3, '2025-04-12');

INSERT INTO order_items (order_id, book_id, qty, unit_price) VALUES
  (1, 1, 1, 14.00), (1, 3, 2, 11.00),
  (2, 3, 1, 11.00), (2, 5, 1, 15.00),
  (3, 2, 1, 16.50),
  (4, 1, 2, 14.00), (4, 3, 1, 11.00);
COMMIT;

CREATE INDEX idx_order_items_book_id ON order_items (book_id);

CREATE VIEW book_sales AS
SELECT b.title,
       a.name AS author,
       COALESCE(SUM(oi.qty), 0) AS units_sold,
       COALESCE(SUM(oi.qty * oi.unit_price), 0) AS revenue
FROM books b
JOIN authors a ON a.id = b.author_id
LEFT JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.id, a.name;

SELECT title, author, units_sold, revenue,
       RANK() OVER (ORDER BY revenue DESC) AS sales_rank
FROM book_sales
ORDER BY sales_rank, title;
=== tests
expr | 1. authors: a duplicate author name is rejected | SELECT cq_rejects('INSERT INTO authors (name) VALUES (''Mort Author''), (''Mort Author'')') AND NOT cq_rejects('INSERT INTO authors (name) VALUES (''New Author'')')
expr | 2. books: price must be above 0 | SELECT cq_rejects('INSERT INTO books (title, author_id, price) VALUES (''Free'', 1, 0)')
expr | 2. books: the author must exist | SELECT cq_rejects('INSERT INTO books (title, author_id, price) VALUES (''Ghost'', 99, 5)')
expr | 2. books: stock defaults to 0 and can't go negative | SELECT cq_rejects('UPDATE books SET stock = -1 WHERE id = 1') AND (SELECT column_default = '0' FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'stock')
expr | 2. books: tags is a required TEXT[] array | SELECT data_type = 'ARRAY' AND udt_name = '_text' AND is_nullable = 'NO' FROM information_schema.columns WHERE table_name = 'books' AND column_name = 'tags'
expr | 3. customers: a duplicate email is rejected | SELECT cq_rejects('INSERT INTO customers (email, name) VALUES (''ana@books.test'', ''Another Ana'')')
expr | 4. orders: the customer must exist | SELECT cq_rejects('INSERT INTO orders (customer_id, ordered_on) VALUES (42, ''2025-05-01'')')
expr | 5. order_items: qty must be above 0 | SELECT cq_rejects('INSERT INTO order_items (order_id, book_id, qty, unit_price) VALUES (3, 1, 0, 14.00)')
expr | 5. order_items: the same book can't appear twice in one order | SELECT cq_rejects('INSERT INTO order_items (order_id, book_id, qty, unit_price) VALUES (1, 1, 1, 14.00)')
expr | 5. order_items: deleting an order cascades to its items | SELECT NOT cq_rejects('DELETE FROM orders WHERE id = 1')
code | 6. Loads the data inside BEGIN ... COMMIT | /\bbegin\s*;[\s\S]*insert\s+into[\s\S]*\bcommit\s*;/i
expr | 6. All data was committed | SELECT (SELECT count(*) FROM books) = 5 AND (SELECT count(*) FROM order_items) = 7 AND now() = statement_timestamp()
expr | 7. Index idx_order_items_book_id exists on order_items (book_id) | SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'order_items' AND indexname = 'idx_order_items_book_id' AND indexdef ILIKE '%(book_id)%')
expr | 8. book_sales is a view | SELECT EXISTS (SELECT 1 FROM information_schema.views WHERE table_name = 'book_sales')
expr | 8. book_sales shows unsold books with 0 units and 0 revenue | SELECT units_sold = 0 AND revenue = 0 FROM book_sales WHERE title = 'Mort'
columns | 9. Report columns are title, author, units_sold, revenue, sales_rank | title, author, units_sold, revenue, sales_rank
result | 9. Report ranks every book by revenue | SELECT * FROM (VALUES ('Guards! Guards!', 'Terry Pratchett', 4, 44.00, 1), ('Kindred', 'Octavia Butler', 3, 42.00, 2), ('Parable of the Sower', 'Octavia Butler', 1, 16.50, 3), ('The Dispossessed', 'Ursula Le Guin', 1, 15.00, 4), ('Mort', 'Terry Pratchett', 0, 0, 5)) AS t(title, author, units_sold, revenue, sales_rank);
