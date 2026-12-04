---
title: Recap: Tables
kind: mastery
---
=== theory
You can now design tables yourself:

- `CREATE TABLE name (column TYPE, ...)` builds a table.
- Types: `INTEGER`, `REAL`, `TEXT`, `BLOB` (plus the empty value `NULL`).
- Constraints: `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`.
- `ALTER TABLE` adds or renames columns or renames a table; `DROP TABLE` removes one.

Time to build a quest board from scratch and clear away the old notes.
=== task
The **Tables** tab shows an old `quest_notes` table that is no longer needed.

1. Create a table named `quests` with these columns, in this order:
   - `id`: `INTEGER PRIMARY KEY`
   - `title`: `TEXT`, `NOT NULL` and `UNIQUE`
   - `reward`: `INTEGER` with a `DEFAULT` of `0`
   - `region`: `TEXT`
2. Add a column `difficulty` of type `TEXT` to `quests` using `ALTER TABLE`.
3. Drop the `quest_notes` table.
=== hint
Build the table first, then one `ALTER TABLE quests ADD COLUMN ...;` and one `DROP TABLE ...;`.
=== starter
-- Build the quests table, then tidy up
=== solution
CREATE TABLE quests (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  reward INTEGER DEFAULT 0,
  region TEXT
);
ALTER TABLE quests ADD COLUMN difficulty TEXT;
DROP TABLE quest_notes;

SELECT * FROM quests;
=== setup
CREATE TABLE quest_notes (note TEXT);
INSERT INTO quest_notes VALUES
  ('Find the lost lantern'),
  ('Ask the blacksmith about swords'),
  ('Feed the dragon (carefully)');
=== tests
code | Uses ALTER TABLE to add difficulty | /alter\s+table\s+quests\s+add\s+(column\s+)?difficulty/i
expr | quests has id, title, reward, region, difficulty in that order | SELECT group_concat(name, ',') = 'id,title,reward,region,difficulty' FROM (SELECT name FROM pragma_table_info('quests') ORDER BY cid)
expr | id is an INTEGER primary key | SELECT pk = 1 AND type = 'INTEGER' FROM pragma_table_info('quests') WHERE name = 'id'
expr | title is TEXT, NOT NULL and UNIQUE | SELECT (SELECT "notnull" = 1 AND type = 'TEXT' FROM pragma_table_info('quests') WHERE name = 'title') AND (SELECT COUNT(*) FROM pragma_index_list('quests') AS il, pragma_index_info(il.name) AS ii WHERE il."unique" = 1 AND ii.name = 'title')
expr | reward defaults to 0, region and difficulty are TEXT, quest_notes is gone | SELECT (SELECT dflt_value = '0' AND type = 'INTEGER' FROM pragma_table_info('quests') WHERE name = 'reward') AND (SELECT COUNT(*) = 2 FROM pragma_table_info('quests') WHERE name IN ('region', 'difficulty') AND type = 'TEXT') AND (SELECT COUNT(*) = 0 FROM sqlite_master WHERE type = 'table' AND name = 'quest_notes')
