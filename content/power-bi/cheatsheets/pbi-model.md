## Star Schemas and Relationships
- **Fact** tables record events (Sales); **dimension** tables describe them (Product, Customer, Date).
- Relationships are **one-to-many** from a dimension key to the fact table, with filters flowing **one → many** (single direction).
- A filter on one dimension does not filter another dimension: `COUNTROWS(Product)` ignores a Country filter.
- `RELATED(Product[Category])` fetches a value from the one side in a row context on the many side.
- `RELATEDTABLE(Sales)` returns the related fact rows of the current dimension row.
- Count what was actually involved with `DISTINCTCOUNT(Sales[CustomerKey])`.
