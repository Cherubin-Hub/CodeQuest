---
title: String Functions
kind: theory_practice
xp: 15
---
=== theory
`pyspark.sql.functions` has a function for most text clean-up jobs. They take a column (name or Column) and return a new Column:

| Function | Example | Result |
|---|---|---|
| `F.trim(c)` | `"  ana "` | `"ana"` |
| `F.upper(c)` / `F.lower(c)` | `"Ana"` | `"ANA"` / `"ana"` |
| `F.initcap(c)` | `"ana silva"` | `"Ana Silva"` |
| `F.length(c)` | `"Ana"` | `3` |
| `F.substring(c, pos, len)` | `F.substring("code", 1, 2)` on `"PT-123"` | `"PT"` (positions start at **1**) |
| `F.concat(c1, c2, ...)` | first + last | `"AnaSilva"` (null if any part is null) |
| `F.concat_ws(sep, c1, ...)` | `F.concat_ws(" ", "first", "last")` | `"Ana Silva"` (skips nulls) |
| `F.split(c, pattern)` | `F.split("tags", ",")` on `"a,b"` | `["a", "b"]` (an array) |
| `F.regexp_replace(c, pattern, rep)` | `F.regexp_replace("phone", "[^0-9]", "")` | digits only |

Functions nest, so `F.upper(F.trim("name"))` trims first, then upper-cases. To put a constant string into `concat`, wrap it in `F.lit(...)`.
=== task
Clean `customers` into `cleaned` with these columns (in order):
1. `full_name`: `first` and `last` trimmed, joined with a space using `concat_ws`, then `initcap`.
2. `email`: trimmed and lower-cased.
3. `country`: the first 2 characters of `code`, upper-cased.
4. `phone`: `phone` with every non-digit removed (`regexp_replace` with `"[^0-9]"`).

Show `cleaned` with `truncate=False`.
=== hint
`F.initcap(F.concat_ws(" ", F.trim("first"), F.trim("last"))).alias("full_name")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Strings").getOrCreate()
customers = spark.createDataFrame(
    [("  ana", "SILVA ", " Ana.Silva@Mail.COM ", "pt-4410", "+351 912-000-111"),
     ("li ", "wei", "LI.WEI@mail.com", "cn-0021", "(86) 555 0199")],
    ["first", "last", "email", "code", "phone"],
)

# cleaned = customers.select(...)
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Strings").getOrCreate()
customers = spark.createDataFrame(
    [("  ana", "SILVA ", " Ana.Silva@Mail.COM ", "pt-4410", "+351 912-000-111"),
     ("li ", "wei", "LI.WEI@mail.com", "cn-0021", "(86) 555 0199")],
    ["first", "last", "email", "code", "phone"],
)

cleaned = customers.select(
    F.initcap(F.concat_ws(" ", F.trim("first"), F.trim("last"))).alias("full_name"),
    F.lower(F.trim("email")).alias("email"),
    F.upper(F.substring("code", 1, 2)).alias("country"),
    F.regexp_replace("phone", "[^0-9]", "").alias("phone"),
)
cleaned.show(truncate=False)
=== tests
expr | cleaned has the four columns | cleaned.columns == ["full_name", "email", "country", "phone"]
expr | full_name is trimmed and capitalized | [r.full_name for r in cleaned.collect()] == ["Ana Silva", "Li Wei"]
expr | email is trimmed and lower-case | [r.email for r in cleaned.collect()] == ["ana.silva@mail.com", "li.wei@mail.com"]
expr | country is the upper-cased prefix | [r.country for r in cleaned.collect()] == ["PT", "CN"]
expr | phone keeps only digits | [r.phone for r in cleaned.collect()] == ["351912000111", "865550199"]
code | Uses concat_ws | /concat_ws\(/
