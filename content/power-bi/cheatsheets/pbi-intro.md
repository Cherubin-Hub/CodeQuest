## Introduction to Power BI
- A Power BI file has three layers: **Power Query** (get and clean data with M), the **model** (tables, relationships, DAX) and the **report** (visuals).
- A **measure** is a named DAX calculation evaluated for every cell of a visual: `Total Sales = SUM(Sales[Amount])`.
- Columns are written `Table[Column]`; quote awkward table names: `'Date'[Year]`. Measures are written `[Measure]`.
- Build measures from measures: `Gross Profit = [Total Sales] - [Total Cost]`.
- `EVALUATE <table>` runs a DAX query; `SUMMARIZECOLUMNS(Product[Category], "Sales", [Total Sales])` builds a visual-like table; add `ORDER BY [Sales] DESC`.
- Comments: `// ...`, `-- ...`, `/* ... */`.
