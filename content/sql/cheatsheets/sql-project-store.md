## 1. Create the table
```sql
CREATE TABLE games (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  platform TEXT,
  price REAL,
  stock INTEGER DEFAULT 0
);
```

## 2. Fill it
```sql
INSERT INTO games (title, platform, price, stock)
VALUES
  ('Dragon Courier', 'Switch', 49.99, 8),
  ('Pixel Farm', 'PC', 19.99, 0);
```

## 3. Change it
```sql
UPDATE games SET stock = stock + 10 WHERE stock = 0;         -- restock
UPDATE games SET price = price - 10 WHERE platform = 'Switch'; -- discount
DELETE FROM games WHERE title = 'Ocean Explorer';             -- discontinue
```
Always check the `WHERE` before running.

## 4. Report on it
```sql
SELECT title, platform, stock,
       ROUND(price * stock, 2) AS stock_value
FROM games
ORDER BY stock_value DESC;
```

## The life of a table
| Step | Statement |
|---|---|
| Build | `CREATE TABLE` |
| Add | `INSERT INTO ... VALUES` |
| Change | `UPDATE ... SET ... WHERE` |
| Remove rows | `DELETE FROM ... WHERE` |
| Read | `SELECT ... FROM ...` |
