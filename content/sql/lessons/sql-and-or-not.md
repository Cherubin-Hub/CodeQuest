---
title: AND, OR and NOT
kind: theory_practice
---
=== theory
One condition is often not enough. Combine several with these keywords:

- **`AND`**: both sides must be true.
- **`OR`**: at least one side must be true.
- **`NOT`**: flips a condition, so true becomes false.

```sql
SELECT name FROM adventurers
WHERE guild = 'Ember' AND level > 10;

SELECT name FROM adventurers
WHERE NOT class = 'Rogue';
```

When you mix `AND` and `OR`, SQL handles `AND` first, which can surprise you. Use **parentheses** to say exactly what you mean:

```sql
WHERE (class = 'Mage' OR class = 'Bard') AND guild = 'Ember'
```

Without the parentheses, this would mean "every Mage, plus Bards from Ember", which is a different question!

The table for this lesson is `adventurers`.
=== task
From `adventurers`, show `name`, `class` and `level` (in that order) for everyone who is a `Mage` **or** a `Healer` **and** has a `level` of at least `10`.
=== hint
Wrap the two class checks in parentheses, then add `AND level >= 10`.
=== starter
-- Mages or Healers at level 10 or higher
SELECT name, class, level FROM adventurers;
=== solution
SELECT name, class, level
FROM adventurers
WHERE (class = 'Mage' OR class = 'Healer') AND level >= 10;
=== setup
CREATE TABLE adventurers (id INTEGER PRIMARY KEY, name TEXT, class TEXT, level INTEGER, guild TEXT);
INSERT INTO adventurers (name, class, level, guild) VALUES
  ('Ivy', 'Mage', 14, 'Ember'),
  ('Rook', 'Knight', 11, 'Granite'),
  ('Sol', 'Healer', 6, 'Ember'),
  ('Wren', 'Healer', 12, 'Granite'),
  ('Talon', 'Rogue', 15, 'Ember'),
  ('Juniper', 'Mage', 8, 'Granite'),
  ('Ezra', 'Mage', 10, 'Ember');
=== tests
code | Uses OR | /\bor\b/i
code | Uses AND | /\band\b/i
result | Shows the right adventurers | SELECT name, class, level FROM adventurers WHERE (class = 'Mage' OR class = 'Healer') AND level >= 10;
