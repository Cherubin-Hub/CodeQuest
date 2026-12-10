## Project Reading
- Usual crashes: Python `and`/`or` on Columns, `== None` comparisons, a `withColumn` result that isn't reassigned, missing parentheses around comparisons.
- Silent bugs: `union` with columns in a different order, an inner join that drops unmatched rows, `count("*")` after an outer join.
- Check row counts after each step and spot-check one key by hand.
- Split jobs into functions that take and return a DataFrame, and chain them with `df.transform(func)`.
- Read each step's input and output columns before changing anything.
