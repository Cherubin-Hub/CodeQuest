## Final Challenges
- Category report: `DIVIDE` margins, `REMOVEFILTERS(Product)` shares, `RANKX(ALL(Product[Category]), ...)` ranks.
- Customer insights: `DISTINCTCOUNT(Sales[CustomerKey])` and `COUNTROWS(FILTER(VALUES(Customer[Customer]), [Order Count] >= 4))`.
- Monthly trend: `TOTALYTD`, `PREVIOUSMONTH`, `MAXX(VALUES('Date'[Year Month]), [Total Sales])`.
- Use filter tables in `SUMMARIZECOLUMNS` to mimic slicers.
