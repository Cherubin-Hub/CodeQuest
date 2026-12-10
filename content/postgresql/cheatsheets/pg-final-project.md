## Final Project: Bookstore Database
- Create tables in dependency order (authors → books → customers → orders → order_items), with identity keys and constraints.
- Use `NUMERIC(8, 2)` for prices, `CHECK` rules for valid values, `TEXT[] DEFAULT '{}'` for tags, and a composite `PRIMARY KEY (order_id, book_id)`.
- `ON DELETE CASCADE` on `order_items.order_id` removes an order's lines with it.
- Load data inside `BEGIN; ... COMMIT;`, index the foreign key `order_items (book_id)`.
- Wrap the sales aggregation (`LEFT JOIN` + `COALESCE(SUM(...), 0)`) in a view, then rank it with `RANK() OVER (ORDER BY revenue DESC)`.
