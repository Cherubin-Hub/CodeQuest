## SELECT a value
```sql
SELECT 'Quest accepted!';   -- text in single quotes
SELECT 42;                  -- numbers need no quotes
SELECT 3, 'potions', 2.5;   -- several values = several columns
```
End each statement with a semicolon `;`. Keywords work in any case, but CAPITALS are easier to read.

## Read a whole table
```sql
SELECT * FROM heroes;       -- * means "every column"
```
`FROM` names the table to look in. Check the **Tables** tab to see what's inside.

## Comments
```sql
-- line comment: ignored until the end of the line
/* block comment:
   can span several lines */
```

## Words to know
| Word | Meaning |
|---|---|
| table | data stored in rows and columns |
| row | one record |
| column | one named piece of information |
| query | a question you ask with `SELECT` |
