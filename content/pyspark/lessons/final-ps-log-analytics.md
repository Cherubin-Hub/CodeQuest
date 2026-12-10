---
title: Final Challenge: Web Log Analytics
kind: mastery
xp: 25
gems: 5
---
=== theory
Server logs are semi-structured text, a perfect Spark job. `F.regexp_extract(col, pattern, group)` pulls one capture group out of each line (an empty string when the line doesn't match):

```python
line = '10.0.0.1 - - [10/Dec/2024:10:00:01] "GET /home HTTP/1.1" 200 512'
pattern = r'^(\S+) .*"(\w+) (\S+) [^"]*" (\d{3}) (\d+)$'
#           ip         method path         status bytes
logs.select(F.regexp_extract("value", pattern, 1).alias("ip"),
            F.regexp_extract("value", pattern, 4).cast("int").alias("status"))
```

Use a raw string (`r'...'`) for regex patterns so Python leaves the backslashes alone. Extract every field, cast the numbers, then analyze with the usual tools.
=== task
`access.log` is created for you. Read it with `spark.read.text`, and using the pattern above:
1. `parsed`: columns `ip`, `method`, `path`, `status` (int) and `bytes` (int), in that order.
2. `by_status`: number of requests per `status` as `requests`, sorted by `status`.
3. `error_paths`: for requests with `status >= 400`, the number of errors per `path` as `errors`, sorted by `errors` descending then `path`. Show it.
4. `top_ip`: the `ip` that transferred the most total `bytes` (a plain string).
=== hint
For 4: `parsed.groupBy("ip").agg(F.sum("bytes").alias("b")).orderBy(F.desc("b")).first().ip`.
=== setup
lines = [
    '10.0.0.1 - - [10/Dec/2024:10:00:01] "GET /home HTTP/1.1" 200 512',
    '10.0.0.2 - - [10/Dec/2024:10:00:03] "GET /cart HTTP/1.1" 500 128',
    '10.0.0.1 - - [10/Dec/2024:10:00:04] "POST /login HTTP/1.1" 401 64',
    '10.0.0.3 - - [10/Dec/2024:10:00:09] "GET /home HTTP/1.1" 200 2048',
    '10.0.0.2 - - [10/Dec/2024:10:00:10] "GET /cart HTTP/1.1" 500 128',
    '10.0.0.1 - - [10/Dec/2024:10:00:12] "GET /missing HTTP/1.1" 404 32',
    '10.0.0.3 - - [10/Dec/2024:10:00:15] "POST /login HTTP/1.1" 200 256',
]
open("access.log", "w").write("\n".join(lines) + "\n")
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("LogAnalytics").getOrCreate()
pattern = r'^(\S+) .*"(\w+) (\S+) [^"]*" (\d{3}) (\d+)$'

logs = spark.read.text("access.log")

# 1. parsed = ...

# 2. by_status = ...

# 3. error_paths = ...

# 4. top_ip = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("LogAnalytics").getOrCreate()
pattern = r'^(\S+) .*"(\w+) (\S+) [^"]*" (\d{3}) (\d+)$'

logs = spark.read.text("access.log")

# 1. parsed = ...
parsed = logs.select(
    F.regexp_extract("value", pattern, 1).alias("ip"),
    F.regexp_extract("value", pattern, 2).alias("method"),
    F.regexp_extract("value", pattern, 3).alias("path"),
    F.regexp_extract("value", pattern, 4).cast("int").alias("status"),
    F.regexp_extract("value", pattern, 5).cast("int").alias("bytes"),
)

# 2. by_status = ...
by_status = parsed.groupBy("status").agg(F.count("*").alias("requests")).orderBy("status")

# 3. error_paths = ...
error_paths = (parsed.filter(F.col("status") >= 400)
               .groupBy("path").agg(F.count("*").alias("errors"))
               .orderBy(F.desc("errors"), "path"))
error_paths.show()

# 4. top_ip = ...
top_ip = parsed.groupBy("ip").agg(F.sum("bytes").alias("b")).orderBy(F.desc("b")).first().ip
=== tests
expr | parsed has the five typed columns | parsed.dtypes == [("ip", "string"), ("method", "string"), ("path", "string"), ("status", "int"), ("bytes", "int")]
expr | parsed extracts the first line correctly | tuple(parsed.first()) == ("10.0.0.1", "GET", "/home", 200, 512)
expr | by_status counts requests per status | [tuple(r) for r in by_status.collect()] == [(200, 3), (401, 1), (404, 1), (500, 2)]
expr | error_paths ranks paths by errors | [tuple(r) for r in error_paths.collect()] == [("/cart", 2), ("/login", 1), ("/missing", 1)]
expr | top_ip is the biggest downloader | top_ip == "10.0.0.3"
output | Shows the error paths | +--------+------+\n|    path|errors|\n+--------+------+\n|   /cart|     2|\n|  /login|     1|\n|/missing|     1|\n+--------+------+
