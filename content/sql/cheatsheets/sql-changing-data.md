## INSERT one row
```sql
INSERT INTO playlist (title, artist, minutes)
VALUES ('Neon Rain', 'The Pixels', 4);
```
Values line up with the listed columns. Left-out columns get their `DEFAULT` or `NULL`; an `INTEGER PRIMARY KEY` numbers itself.

## INSERT several rows
```sql
INSERT INTO sneakers (model, brand, price)
VALUES
  ('Cloud Hopper', 'Zoomly', 89.99),
  ('Street Comet', 'Kicko', 74.5);
```

## UPDATE
```sql
UPDATE garden
SET height_cm = 35, watered = 'yes'
WHERE name = 'Fern';

UPDATE games SET stock = stock + 10 WHERE stock = 0;  -- use the old value
```

## DELETE
```sql
DELETE FROM backpack
WHERE value < 5;
```
`DELETE` removes rows; the table stays. `DROP TABLE` removes the table.

## Forgetting WHERE
| Statement | What happens |
|---|---|
| `UPDATE t SET x = 0;` | **every** row changes |
| `DELETE FROM t;` | **every** row is deleted |

Preview first: run `SELECT * FROM t WHERE ...;` with the same `WHERE`.

## Seeing the result
`INSERT`, `UPDATE` and `DELETE` print nothing. Add a `SELECT * FROM t;` afterwards to check.
